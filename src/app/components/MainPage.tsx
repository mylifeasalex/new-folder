import Link from 'next/link';

type StatusType = 'red' | 'yellow' | 'green';

function getCardStatus(cardId: string): { status: StatusType; label: string } {
  const redCards = ['personal-data','books','travel','music','games','jokes','hospital','tracker','subjects','astrology','taro','numerology','dreams','wishlist','writing-projects'];
  const yellowCards = ['movies','alcohol','languages','daily-care','cleaning','budget','fitness','contacts'];
  const greenCards = ['donation','social','nature','family','plans','animals'];
  if (redCards.includes(cardId)) return { status: 'red', label: 'В разработке' };
  if (yellowCards.includes(cardId)) return { status: 'yellow', label: 'В процессе' };
  if (greenCards.includes(cardId)) return { status: 'green', label: 'Готово' };
  return { status: 'red', label: 'В разработке' };
}

function StatusBar({ cardId }: { cardId: string }) {
  const { status, label } = getCardStatus(cardId);
  const styles: Record<StatusType, { bg: string; text: string }> = {
    red:    { bg: 'bg-red-400/25',   text: 'text-red-200' },
    yellow: { bg: 'bg-yellow-400/25', text: 'text-yellow-200' },
    green:  { bg: 'bg-green-400/25',  text: 'text-green-200' },
  };
  const s = styles[status];
  return (
    <div className={`w-full ${s.bg} ${s.text} text-xs font-medium py-2 px-3 flex items-center justify-center gap-1.5`}>
      <span className="text-[10px]">{status==='red'?'🔴':status==='yellow'?'🟡':'🟢'}</span>
      {label}
    </div>
  );
}

function Card({ children, cardId, count, className = '' }: { children: React.ReactNode; cardId: string; count?: number; className?: string }) {
  const showCount = count !== undefined && !isNaN(count);
  return (
    <div className={`bg-white/5 backdrop-blur-sm rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-105 cursor-pointer group border border-white/10 overflow-hidden relative flex flex-col h-full ${className}`}>
      {showCount && <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500/90 to-violet-500/90 text-white text-sm font-bold rounded-full w-10 h-10 flex items-center justify-center z-10"><span>{count}</span></div>}
      <div className="text-center p-8 flex flex-col items-center flex-1 justify-center">{children}</div>
      <StatusBar cardId={cardId} />
    </div>
  );
}

interface MainPageProps {
  currentYear: string;
  moviesCount: number;
  booksCount: number;
  musicCount: number;
}

export function MainPage({ currentYear, moviesCount, booksCount, musicCount }: MainPageProps) {
  const safeYear = parseInt(currentYear) || new Date().getFullYear();
  
  return (
    <div className="py-8 px-8">
      <div className="min-h-[30vh] flex items-center justify-center text-center mb-8">
        <div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent">Мой персональный мир</h1>
          <p className="text-xl text-amber-100">Центр управления вашей жизнью</p>
        </div>
      </div>

      {/* 👤 О СЕБЕ */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-white text-center mb-8">👤 О себе</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Семья — ГОТОВО */}
          <Link href="/i/family" className="h-full">
            <Card cardId="family">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6 overflow-hidden">
                <img src="/images/family-photo.jpg" alt="Семья" className="w-full h-full object-cover"
                  onError={(e) => {
                    const t = e.target as HTMLImageElement;
                    t.style.display = 'none';
                    const p = t.parentElement;
                    if (p) p.innerHTML = '<span class="text-4xl text-emerald-200">👨‍👩‍👧‍👦</span>';
                  }}
                />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Семья</h3>
              <p className="text-amber-100 text-sm mb-4">Члены семьи и родственные связи</p>
              <div className="text-xs text-emerald-200 bg-gradient-to-r from-emerald-600/50 to-teal-600/50 rounded-lg py-2 px-4 inline-block border border-emerald-500/40">
                Родственные связи
              </div>
            </Card>
          </Link>

          {/* Мои планы */}
          <Link href="/i/plans" className="h-full">
            <Card cardId="plans" count={safeYear}>
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-500/30 to-violet-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6 overflow-hidden">
                <img src="/images/plans-photo.jpg" alt="Планы" className="w-full h-full object-cover"
                  onError={(e) => {
                    const t = e.target as HTMLImageElement;
                    t.style.display = 'none';
                    const p = t.parentElement;
                    if (p) p.innerHTML = '<span class="text-4xl text-purple-200">📋</span>';
                  }}
                />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Мои планы</h3>
              <p className="text-amber-100/90 text-sm mb-4">Цели на {safeYear} год, задачи, этапы выполнения</p>
              <div className="text-xs text-purple-200 bg-gradient-to-r from-purple-600/60 to-violet-600/60 rounded-lg py-2 px-5 inline-block">Управление целями</div>
            </Card>
          </Link>

          {/* Животные */}
          <Link href="/i/animals" className="h-full">
            <Card cardId="animals">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6">
                <span className="text-4xl text-amber-200">🐾</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Животные</h3>
              <p className="text-amber-100 text-sm mb-4">Питомцы, ветеринарные карты, уход</p>
              <div className="text-xs text-amber-200 bg-gradient-to-r from-amber-600/50 to-orange-600/50 rounded-lg py-2 px-5 inline-block border border-amber-500/40">Мои питомцы</div>
            </Card>
          </Link>
        </div>
      </div>

      {/* 📦 МОИ КОЛЛЕКЦИИ */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-white text-center mb-10">📦 Мои коллекции</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-8">
          <Link href="/collections/movies" className="h-full">
            <Card cardId="movies" count={moviesCount}>
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-purple-500/30 to-violet-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6 overflow-hidden">
                <img src="/images/movies-photo.jpg" alt="Фильмы" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-3xl text-purple-200">🎬</span>'; }}
                />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Фильмы</h3>
              <p className="text-amber-100/90 text-sm mb-4">Фильмы, сериалы, мультфильмы, шоу</p>
              <div className="text-xs text-purple-200 bg-gradient-to-r from-purple-600/60 to-violet-600/60 rounded-lg py-2 px-5 inline-block">Кинотека</div>
            </Card>
          </Link>
          <Link href="/collections/books" className="h-full">
            <Card cardId="books" count={booksCount}>
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6 overflow-hidden">
                <img src="/images/books-photo.jpg" alt="Книги" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-3xl text-amber-200">📚</span>'; }}
                />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Книги</h3>
              <p className="text-amber-100/90 text-sm mb-4">Библиотека, учебные материалы, комиксы</p>
              <div className="text-xs text-amber-200 bg-gradient-to-r from-amber-600/60 to-orange-600/60 rounded-lg py-2 px-5 inline-block">Личная библиотека</div>
            </Card>
          </Link>
          <Link href="/personal-space/travel" className="h-full">
            <Card cardId="travel">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6 overflow-hidden">
                <img src="/images/travel-photo.jpg" alt="Путешествия" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-3xl text-cyan-200">🧳</span>'; }}
                />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Путешествия</h3>
              <p className="text-amber-100/90 text-sm mb-4">Маршруты, фотографии, воспоминания</p>
              <div className="text-xs text-cyan-200 bg-gradient-to-r from-cyan-600/60 to-blue-600/60 rounded-lg py-2 px-5 inline-block">Дневник путешественника</div>
            </Card>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Link href="/collections/music" className="h-full">
            <Card cardId="music" count={musicCount}>
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-pink-500/30 to-rose-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4 overflow-hidden">
                <img src="/images/music-photo.jpg" alt="Музыка" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-2xl text-pink-200">🎵</span>'; }}
                />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Музыка</h3>
              <p className="text-amber-100/90 text-sm mb-3">Концерты, альбомы, плейлисты</p>
              <div className="text-xs text-pink-200 bg-gradient-to-r from-pink-600/60 to-rose-600/60 rounded-lg py-1 px-4 inline-block">Музыкальная коллекция</div>
            </Card>
          </Link>
          <Link href="/personal-space/games" className="h-full">
            <Card cardId="games">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4 overflow-hidden">
                <img src="/images/games-photo.jpg" alt="Игры" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-2xl text-green-200">🎮</span>'; }}
                />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Игры</h3>
              <p className="text-amber-100/90 text-sm mb-3">Видеоигры, настольные игры</p>
              <div className="text-xs text-green-200 bg-gradient-to-r from-green-600/60 to-emerald-600/60 rounded-lg py-1 px-4 inline-block">Игровая коллекция</div>
            </Card>
          </Link>
          <Link href="/jokes" className="h-full">
            <Card cardId="jokes">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-yellow-500/30 to-amber-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4 overflow-hidden">
                <img src="/images/jokes-photo.jpg" alt="Анекдоты" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-2xl text-yellow-200">😂</span>'; }}
                />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Анекдоты</h3>
              <p className="text-amber-100/90 text-sm mb-3">Коллекция шуток, забавных историй</p>
              <div className="text-xs text-yellow-200 bg-gradient-to-r from-yellow-600/60 to-amber-600/60 rounded-lg py-1 px-4 inline-block">Для настроения</div>
            </Card>
          </Link>
          <Link href="/collections/alcohol" className="h-full">
            <Card cardId="alcohol">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-rose-500/30 to-pink-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4 overflow-hidden">
                <img src="/images/alcohol-photo.jpg" alt="Алкоголь" className="w-full h-full object-cover"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display = 'none'; const p = t.parentElement; if (p) p.innerHTML = '<span class="text-2xl text-rose-200">🍷</span>'; }}
                />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Алкоголь</h3>
              <p className="text-amber-100/90 text-sm mb-3">Коллекция напитков, отсортированная по крепости</p>
              <div className="text-xs text-rose-200 bg-gradient-to-r from-rose-600/60 to-pink-600/60 rounded-lg py-1 px-4 inline-block">Винная карта</div>
            </Card>
          </Link>
        </div>
      </div>

      {/* 💊 ЗДОРОВЬЕ */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8">💊 Здоровье</h2><div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <Link href="/health/hospital" className="h-full"><Card cardId="hospital"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-red-500/30 to-rose-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-red-200">🏥</span></div><h3 className="text-2xl font-bold text-white mb-2">Больница</h3><p className="text-amber-100 text-sm mb-4">Медицинская карта, рецепты, история болезней</p><div className="text-xs text-red-200 bg-gradient-to-r from-red-600/60 to-rose-600/60 rounded-lg py-2 px-5 inline-block">Медицинский архив</div></Card></Link>
        <Link href="/health/fitness" className="h-full"><Card cardId="fitness"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-green-200">🥗</span></div><h3 className="text-2xl font-bold text-white mb-2">Фитнес и питание</h3><p className="text-amber-100 text-sm mb-4">Контроль веса, активность, рацион, рецепты, вода</p><div className="text-xs text-green-200 bg-gradient-to-r from-green-600/60 to-emerald-600/60 rounded-lg py-2 px-5 inline-block">Здоровый образ жизни</div></Card></Link>
        <Link href="/health/tracker" className="h-full"><Card cardId="tracker"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-amber-200">📊</span></div><h3 className="text-2xl font-bold text-white mb-2">Трекер</h3><p className="text-amber-100 text-sm mb-4">Отслеживание привычек: курение, бег, алкоголь и другое</p><div className="text-xs text-amber-200 bg-gradient-to-r from-amber-600/60 to-orange-600/60 rounded-lg py-2 px-5 inline-block">Трекер привычек</div></Card></Link>
      </div></div>

      {/* 📚 УЧЁБА */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8">📚 Учёба</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Link href="/study/languages" className="h-full"><Card cardId="languages"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-indigo-200">🌍</span></div><h3 className="text-2xl font-bold text-white mb-2">Языки</h3><p className="text-amber-100 text-sm mb-4">Изучение иностранных языков, словари</p><div className="text-xs text-indigo-200 bg-gradient-to-r from-indigo-600/60 to-purple-600/60 rounded-lg py-2 px-5 inline-block">Лингвистика</div></Card></Link>
        <Link href="/study/subjects" className="h-full"><Card cardId="subjects"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-amber-200">📘</span></div><h3 className="text-2xl font-bold text-white mb-2">Предметы</h3><p className="text-amber-100 text-sm mb-4">Академические дисциплины, курсы, материалы</p><div className="text-xs text-amber-200 bg-gradient-to-r from-amber-600/60 to-orange-600/60 rounded-lg py-2 px-5 inline-block">Академия</div></Card></Link>
      </div></div>

      {/* ✨ КРАСОТА И УЮТ */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8 bg-gradient-to-r from-pink-300 to-rose-300 bg-clip-text text-transparent">✨ Красота и уют</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Link href="/beauty/daily-care" className="h-full"><Card cardId="daily-care"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-pink-500/30 to-rose-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-pink-200">💄</span></div><h3 className="text-2xl font-bold text-white mb-2">Ежедневный уход</h3><p className="text-amber-100 text-sm mb-4">Косметика, процедуры, уходовая рутина</p><div className="text-xs text-pink-200 bg-gradient-to-r from-pink-600/60 to-rose-600/60 rounded-lg py-2 px-5 inline-block">Бьюти-архив</div></Card></Link>
        <Link href="/beauty/cleaning" className="h-full"><Card cardId="cleaning"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-yellow-500/30 to-amber-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-yellow-200">🧹</span></div><h3 className="text-2xl font-bold text-white mb-2">Уборка</h3><p className="text-amber-100 text-sm mb-4">График уборки, чек-листы, организация пространства</p><div className="text-xs text-yellow-200 bg-gradient-to-r from-yellow-600/60 to-amber-600/60 rounded-lg py-2 px-5 inline-block">Домашний органайзер</div></Card></Link>
      </div></div>

      {/* 💰 ФИНАНСЫ */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8">💰 Финансы</h2><div className="grid grid-cols-1 max-w-xl mx-auto"><Link href="/finance/budget" className="h-full"><Card cardId="budget"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-indigo-200">📊</span></div><h3 className="text-2xl font-bold text-white mb-2">Бюджет</h3><p className="text-amber-100 text-sm mb-4">Доходы, расходы, финансовое планирование</p><div className="text-xs text-indigo-200 bg-gradient-to-r from-indigo-600/60 to-purple-600/60 rounded-lg py-2 px-5 inline-block">Финансовый контроль</div></Card></Link></div></div>

      {/* 🔮 ЭЗОТЕРИКА */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">🔮 Эзотерика</h2><div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
        <Link href="/esoterics/astrology" className="h-full"><Card cardId="astrology"><div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4"><span className="text-2xl text-indigo-200">⭐</span></div><h3 className="text-xl font-bold text-white mb-2">Астрология</h3><p className="text-amber-100/90 text-sm mb-3">Натальная карта, транзиты, прогнозы</p></Card></Link>
        <Link href="/esoterics/taro" className="h-full"><Card cardId="taro"><div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4"><span className="text-2xl text-violet-200">🃏</span></div><h3 className="text-xl font-bold text-white mb-2">Таро</h3><p className="text-amber-100/90 text-sm mb-3">Расклады, значения карт, дневник</p></Card></Link>
        <Link href="/esoterics/numerology" className="h-full"><Card cardId="numerology"><div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4"><span className="text-2xl text-amber-200">⚕️</span></div><h3 className="text-xl font-bold text-white mb-2">Нумерология</h3><p className="text-amber-100/90 text-sm mb-3">Матрица судьбы, числа, руны</p></Card></Link>
        <Link href="/esoterics/dreams" className="h-full"><Card cardId="dreams"><div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-4"><span className="text-2xl text-blue-200">🌙</span></div><h3 className="text-xl font-bold text-white mb-2">Сны</h3><p className="text-amber-100/90 text-sm mb-3">Дневник снов, толкования</p></Card></Link>
      </div></div>

      {/* 🌟 МОИ МЕЧТЫ */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8">🌟 Мои мечты</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Link href="/dreams/wishlist" className="h-full"><Card cardId="wishlist"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-yellow-500/30 to-amber-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-yellow-200">🎁</span></div><h3 className="text-2xl font-bold text-white mb-2">Список желаний</h3><p className="text-amber-100/90 text-sm mb-4">Цели, мечты, планы на будущее</p></Card></Link>
        <Link href="/dreams/writing-projects" className="h-full"><Card cardId="writing-projects"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-amber-200">✍️</span></div><h3 className="text-2xl font-bold text-white mb-2">Лит. проекты</h3><p className="text-amber-100/90 text-sm mb-4">Идеи, сюжеты, персонажи</p></Card></Link>
      </div></div>

      {/* ❤️ ВОЛОНТЕРСТВО */}
      <div className="mb-16"><h2 className="text-3xl font-bold text-white text-center mb-8 bg-gradient-to-r from-red-300 to-rose-300 bg-clip-text text-transparent">❤️ Волонтерство</h2><div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <Link href="/volunteering/donation" className="h-full"><Card cardId="donation"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-red-500/30 to-rose-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-red-200">❤️</span></div><h3 className="text-2xl font-bold text-white mb-2">Донорство</h3><p className="text-amber-100 text-sm mb-4">Донорство крови, костного мозга</p></Card></Link>
        <Link href="/volunteering/social" className="h-full"><Card cardId="social"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-amber-200">🤝</span></div><h3 className="text-2xl font-bold text-white mb-2">Социальное</h3><p className="text-amber-100 text-sm mb-4">Помощь людям, сбор вещей</p></Card></Link>
        <Link href="/volunteering/nature" className="h-full"><Card cardId="nature"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-green-200">🌿</span></div><h3 className="text-2xl font-bold text-white mb-2">Природа и животные</h3><p className="text-amber-100 text-sm mb-4">Экологические акции, помощь приютам</p></Card></Link>
      </div></div>

      {/* 👥 ЛЮДИ */}
      <div><h2 className="text-3xl font-bold text-white text-center mb-8">👥 Люди</h2><div className="grid grid-cols-1 max-w-xl mx-auto">
        <Link href="/people/contacts" className="h-full"><Card cardId="contacts"><div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 mb-6"><span className="text-3xl text-indigo-200">📇</span></div><h3 className="text-2xl font-bold text-white mb-2">Контакты</h3><p className="text-amber-100 text-sm mb-4">Важные люди, контактная информация, связи</p></Card></Link>
      </div></div>
    </div>
  );
}