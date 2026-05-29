// /src/lib/database.ts
export interface FilmSeries {
  id: string;
  seriesTitle: string;
  order: number;
}

export interface Film {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  ageRating?: string;
  genres: string[];
  tags: string[];
  countries: string[];
  duration?: number;
  imageUrl?: string;
  description?: string;
  myRating?: number;
  status: 'watched' | 'planned';
  externalLinks: {
    kinopoisk?: string;
    imdb?: string;
    wikipedia?: string;
    other?: string[];
  };
  isFavorite?: boolean;
  watchDate?: string;
  rewatchCount?: number;
  filmSeries?: FilmSeries;
  seriesOrder?: number;
  isSeriesMain?: boolean;
  directors?: string[];
  companies?: string[];
}

export interface Actor {
  id: string;
  actorName: string;
  characterName: string;
  isFavorite: boolean;
  roleType: 'main' | 'antagonist' | 'memorable';
  photoUrl?: string;
}

export interface ExternalLinks {
  doramalive?: string;
  doramatv?: string;
  kinopoisk?: string;
  imdb?: string;
  wikipedia?: string;
  other?: string[];
}

export interface FavoriteEpisode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  episodeTitle: string;
  favoriteMoment: string;
  description: string;
  timestamp?: string;
}

export interface Drama {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  ageRating?: string;
  genres: string[];
  tags: string[];
  countries: string[];
  totalEpisodes: number;
  episodeDuration?: number;
  imageUrl?: string;
  description?: string;
  actors: Actor[];
  directors: string[];
  platforms: string[];
  myRating?: number;
  status: 'watched' | 'watching' | 'planned';
  currentEpisode?: number;
  externalLinks: ExternalLinks;
  isFavorite?: boolean;
  favoriteEpisodes?: FavoriteEpisode[];
}

export interface Season {
  seasonNumber: number;
  episodesCount: number;
  year: number;
  imageUrl?: string;
}

export interface SeriesCycle {
  id: string;
  cycleTitle: string;
  order: number;
}

export interface Series {
  id: string;
  title: string;
  originalTitle?: string;
  startYear: number;
  endYear?: number;
  ageRating?: string;
  genres: string[];
  tags: string[];
  countries: string[];
  seasons: Season[];
  totalSeasons: number;
  totalEpisodes: number;
  episodeDuration?: number;
  imageUrl?: string;
  description?: string;
  myRating?: number;
  status: 'watched' | 'watching' | 'planned';
  currentSeason?: number;
  currentEpisode?: number;
  externalLinks: {
    kinopoisk?: string;
    imdb?: string;
    wikipedia?: string;
    other?: string[];
  };
  isFavorite?: boolean;
  seriesCycle?: SeriesCycle;
  cycleOrder?: number;
  isCycleMain?: boolean;
  favoriteEpisodes?: FavoriteEpisode[];
}

class MovieDatabase {
  private dbName = 'MovieCollectionDB';
  private db: IDBDatabase | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized && this.db) {
      return;
    }

    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        reject('IndexedDB доступен только в браузере');
        return;
      }

      console.log('Инициализация IndexedDB...');

      // Версия 4 с тремя хранилищами
      const request = indexedDB.open(this.dbName, 4);

      request.onerror = (event) => {
        console.warn('Предупреждение при открытии IndexedDB');
        reject('Ошибка открытия базы данных');
      };

      request.onupgradeneeded = (event) => {
        console.log('Обновление структуры базы данных...');
        const db = (event.target as IDBOpenDBRequest).result;
        const oldVersion = event.oldVersion || 0;

        // Создаем или обновляем хранилище для фильмов
        if (!db.objectStoreNames.contains('movies')) {
          const store = db.createObjectStore('movies', { keyPath: 'id' });
          store.createIndex('title', 'title', { unique: false });
          store.createIndex('year', 'year', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('isFavorite', 'isFavorite', { unique: false });
          console.log('Хранилище movies создано');
        }

        // Создаем хранилище для дорам
        if (!db.objectStoreNames.contains('dramas')) {
          const store = db.createObjectStore('dramas', { keyPath: 'id' });
          store.createIndex('title', 'title', { unique: false });
          store.createIndex('year', 'year', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('isFavorite', 'isFavorite', { unique: false });
          console.log('Хранилище dramas создано');
        }

        // Создаем хранилище для сериалов
        if (!db.objectStoreNames.contains('series')) {
          const store = db.createObjectStore('series', { keyPath: 'id' });
          store.createIndex('title', 'title', { unique: false });
          store.createIndex('startYear', 'startYear', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('isFavorite', 'isFavorite', { unique: false });
          console.log('Хранилище series создано');
        }
      };

      request.onsuccess = async (event) => {
        console.log('IndexedDB успешно открыта');
        this.db = (event.target as IDBOpenDBRequest).result;
        this.initialized = true;
        
        // Мигрируем данные из localStorage
        try {
          await this.migrateAllFromLocalStorage();
        } catch (error) {
          console.warn('Миграция данных не удалась:', error);
        }
        
        resolve();
      };

      request.onblocked = () => {
        console.warn('База данных заблокирована');
        reject('База данных заблокирована');
      };
    });
  }

  // Миграция всех данных из localStorage
  private async migrateAllFromLocalStorage(): Promise<void> {
    console.log('Начинаем миграцию данных из localStorage...');
    
    await this.migrateCollection('movies');
    await this.migrateCollection('dramas');
    await this.migrateCollection('series');
    
    console.log('✅ Миграция завершена');
  }

  private async migrateCollection(collectionName: string): Promise<void> {
    const savedData = localStorage.getItem(collectionName);
    if (!savedData) {
      console.log(`Нет данных для ${collectionName} в localStorage`);
      return;
    }

    try {
      const items = JSON.parse(savedData);
      console.log(`Найдено ${items.length} ${collectionName} для миграции`);

      if (!this.db) {
        throw new Error('База данных не инициализирована');
      }

      // Проверяем, есть ли уже данные в IndexedDB
      const existingData = await this.getAll(collectionName);
      if (existingData.length > 0) {
        console.log(`В ${collectionName} уже есть данные, пропускаем миграцию`);
        return;
      }

      console.log(`Начинаем миграцию ${collectionName}...`);

      // Добавляем все данные
      const transaction = this.db.transaction([collectionName], 'readwrite');
      const store = transaction.objectStore(collectionName);
      
      let migrated = 0;
      for (const item of items) {
        try {
          store.add(item);
          migrated++;
        } catch (error) {
          console.error(`Ошибка при миграции элемента ${collectionName}:`, error);
        }
      }

      transaction.oncomplete = () => {
        console.log(`✅ Успешно мигрировано ${migrated} ${collectionName}`);
        
        // Удаляем данные из localStorage только если миграция прошла успешно
        if (migrated > 0) {
          localStorage.removeItem(collectionName);
          console.log(`Данные ${collectionName} удалены из localStorage`);
        }
      };

      transaction.onerror = (error) => {
        console.error(`Ошибка транзакции для ${collectionName}:`, error);
      };

    } catch (error) {
      console.error(`Ошибка при миграции ${collectionName}:`, error);
    }
  }

  // Общие методы для работы с хранилищами
  private async ensureConnection(): Promise<void> {
    if (!this.initialized || !this.db) {
      await this.init();
    }
  }

  private async getAll(collectionName: string): Promise<any[]> {
    await this.ensureConnection();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject('База данных не инициализирована');
        return;
      }

      try {
        const transaction = this.db.transaction([collectionName], 'readonly');
        const store = transaction.objectStore(collectionName);
        const request = store.getAll();

        request.onsuccess = () => {
          resolve(request.result || []);
        };

        request.onerror = () => {
          reject(`Ошибка при получении ${collectionName}`);
        };
      } catch (error) {
        reject('Ошибка создания транзакции');
      }
    });
  }

  private async getById(collectionName: string, id: string): Promise<any> {
    await this.ensureConnection();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject('База данных не инициализирована');
        return;
      }

      try {
        const transaction = this.db.transaction([collectionName], 'readonly');
        const store = transaction.objectStore(collectionName);
        const request = store.get(id);

        request.onsuccess = () => {
          resolve(request.result || null);
        };

        request.onerror = () => {
          reject(`Ошибка при получении ${collectionName}`);
        };
      } catch (error) {
        reject('Ошибка создания транзакции');
      }
    });
  }

  private async add(collectionName: string, item: any): Promise<void> {
    await this.ensureConnection();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject('База данных не инициализирована');
        return;
      }

      try {
        const transaction = this.db.transaction([collectionName], 'readwrite');
        const store = transaction.objectStore(collectionName);
        const request = store.add(item);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(`Не удалось добавить ${collectionName}`);
        };
      } catch (error) {
        reject('Ошибка создания транзакции');
      }
    });
  }

  private async update(collectionName: string, item: any): Promise<void> {
    await this.ensureConnection();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject('База данных не инициализирована');
        return;
      }

      try {
        const transaction = this.db.transaction([collectionName], 'readwrite');
        const store = transaction.objectStore(collectionName);
        const request = store.put(item);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(`Не удалось обновить ${collectionName}`);
        };
      } catch (error) {
        reject('Ошибка создания транзакции');
      }
    });
  }

  private async delete(collectionName: string, id: string): Promise<void> {
    await this.ensureConnection();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject('База данных не инициализирована');
        return;
      }

      try {
        const transaction = this.db.transaction([collectionName], 'readwrite');
        const store = transaction.objectStore(collectionName);
        const request = store.delete(id);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(`Не удалось удалить ${collectionName}`);
        };
      } catch (error) {
        reject('Ошибка создания транзакции');
      }
    });
  }

  // Методы для фильмов (совместимость)
  async getAllFilms(): Promise<Film[]> {
    return this.getAll('movies');
  }

  async getFilmById(id: string): Promise<Film | null> {
    return this.getById('movies', id);
  }

  async addFilm(film: Film): Promise<void> {
    return this.add('movies', film);
  }

  async updateFilm(film: Film): Promise<void> {
    return this.update('movies', film);
  }

  async deleteFilm(id: string): Promise<void> {
    return this.delete('movies', id);
  }

  // Методы для дорам
  async getAllDramas(): Promise<Drama[]> {
    return this.getAll('dramas');
  }

  async getDramaById(id: string): Promise<Drama | null> {
    return this.getById('dramas', id);
  }

  async addDrama(drama: Drama): Promise<void> {
    return this.add('dramas', drama);
  }

  async updateDrama(drama: Drama): Promise<void> {
    return this.update('dramas', drama);
  }

  async deleteDrama(id: string): Promise<void> {
    return this.delete('dramas', id);
  }

  // Методы для сериалов
  async getAllSeries(): Promise<Series[]> {
    return this.getAll('series');
  }

  async getSeriesById(id: string): Promise<Series | null> {
    return this.getById('series', id);
  }

  async addSeries(series: Series): Promise<void> {
    return this.add('series', series);
  }

  async updateSeries(series: Series): Promise<void> {
    return this.update('series', series);
  }

  async deleteSeries(id: string): Promise<void> {
    return this.delete('series', id);
  }

  // Методы для статистики
  async getMoviesStatistics() {
    const films = await this.getAllFilms();
    
    return {
      total: films.length,
      watched: films.filter(f => f.status === 'watched').length,
      planned: films.filter(f => f.status === 'planned').length,
      favorite: films.filter(f => f.isFavorite).length
    };
  }

  async getDramasStatistics() {
    const dramas = await this.getAllDramas();
    
    return {
      total: dramas.length,
      watched: dramas.filter(d => d.status === 'watched').length,
      watching: dramas.filter(d => d.status === 'watching').length,
      planned: dramas.filter(d => d.status === 'planned').length,
      favorite: dramas.filter(d => d.isFavorite).length
    };
  }

  async getSeriesStatistics() {
    const series = await this.getAllSeries();
    
    return {
      total: series.length,
      watched: series.filter(s => s.status === 'watched').length,
      watching: series.filter(s => s.status === 'watching').length,
      planned: series.filter(s => s.status === 'planned').length,
      favorite: series.filter(s => s.isFavorite).length
    };
  }

  // Метод для сброса базы данных
  async resetDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(this.dbName);
      
      request.onsuccess = () => {
        this.db = null;
        this.initialized = false;
        console.log('База данных сброшена');
        resolve();
      };
      
      request.onerror = () => {
        reject('Не удалось сбросить базу данных');
      };
    });
  }

  // Проверка состояния данных
  async checkStatus() {
    // Исправляем тип для TypeScript
    const results: {
      localStorage: Record<string, { hasData: boolean; count: number }>;
      indexedDB: Record<string, { hasData: boolean; count: number }>;
    } = {
      localStorage: {},
      indexedDB: {}
    };

    const collections = ['movies', 'dramas', 'series'];
    
    for (const collection of collections) {
      const localStorageData = localStorage.getItem(collection);
      const localStorageCount = localStorageData ? JSON.parse(localStorageData).length : 0;
      
      let indexedDBCount = 0;
      try {
        const data = await this.getAll(collection);
        indexedDBCount = data.length;
      } catch (error) {
        console.error(`Ошибка при проверке ${collection}:`, error);
      }
      
      results.localStorage[collection] = {
        hasData: localStorageCount > 0,
        count: localStorageCount
      };
      
      results.indexedDB[collection] = {
        hasData: indexedDBCount > 0,
        count: indexedDBCount
      };
    }
    
    return results;
  }
}

export const movieDB = new MovieDatabase();