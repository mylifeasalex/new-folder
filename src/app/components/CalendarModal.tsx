'use client';

import { useState, useEffect } from 'react';

type CalendarView = 'day' | 'week' | 'month';

const CALENDAR_GROUPS = [
  { id: 'all', name: 'Всё', color: 'from-slate-500 to-slate-600', emoji: '📅' },
  { id: 'health', name: 'Здоровье', color: 'from-red-500 to-rose-500', emoji: '💊' },
  { id: 'study', name: 'Учёба', color: 'from-indigo-500 to-purple-500', emoji: '📚' },
  { id: 'beauty', name: 'Красота и уют', color: 'from-pink-500 to-rose-500', emoji: '✨' },
  { id: 'volunteering', name: 'Волонтерство', color: 'from-red-500 to-rose-500', emoji: '❤️' },
  { id: 'people', name: 'Люди', color: 'from-indigo-500 to-purple-500', emoji: '👥' },
];

const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

interface CalendarEvent {
  date: string;
  title: string;
  group: string;
  color: string;
}

interface CalendarModalProps {
  onClose: () => void;
}

function getAgeWord(age: number): string {
  if (age === 0) return 'лет';
  const d = age % 10;
  const dd = age % 100;
  if (dd >= 11 && dd <= 19) return 'лет';
  switch (d) { case 1: return 'год'; case 2: case 3: case 4: return 'года'; default: return 'лет'; }
}

function formatDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function getDaysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

function getFirstDayOfMonth(y: number, m: number): number {
  const fd = new Date(y, m, 1).getDay();
  return fd === 0 ? 6 : fd - 1;
}

function isToday(d: Date): boolean {
  return d.toDateString() === new Date().toDateString();
}

export function CalendarModal({ onClose }: CalendarModalProps) {
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [view, setView] = useState<CalendarView>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedWeekStart, setSelectedWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  });
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showWeekPicker, setShowWeekPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState(() => new Date().getMonth());
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);

  useEffect(() => { loadAllEvents(); }, []);

  const loadAllEvents = () => {
    setIsLoadingEvents(true);
    const events: CalendarEvent[] = [];
    loadFamilyEvents(events, () => {
      loadDonationEvents(events, () => {
        loadSocialEvents(events, () => {
          loadNatureEvents(events, () => {
            loadBeautyEvents(events, () => {
              loadContactsEvents(events, () => {
                setAllEvents(events);
                setIsLoadingEvents(false);
              });
            });
          });
        });
      });
    });
  };

  const loadFamilyEvents = (events: CalendarEvent[], callback: () => void) => {
    try {
      const raw = localStorage.getItem('family_people');
      if (!raw) { callback(); return; }
      const people = JSON.parse(raw);
      const currentYear = new Date().getFullYear();
      
      for (const person of people) {
        if (person.birthDate) {
          const bd = new Date(person.birthDate);
          const month = bd.getMonth() + 1;
          const day = bd.getDate();
          const birthYear = bd.getFullYear();
          const fullName = [person.lastName, person.firstName, person.middleName].filter(Boolean).join(' ') || 'Без имени';
          const age = currentYear - birthYear;
          const ageStr = age > 0 ? ` — ${age} ${getAgeWord(age)}` : '';
          
          if (person.isDeceased && person.deathDate) {
            const dd = new Date(person.deathDate);
            const ds = `${dd.getFullYear()}-${String(dd.getMonth()+1).padStart(2,'0')}-${String(dd.getDate()).padStart(2,'0')}`;
            events.push({
              date: ds,
              title: `🕊️ ${fullName} (${formatDateShort(person.birthDate)} — ${formatDateShort(person.deathDate)})`,
              group: 'people',
              color: 'bg-gray-400/30'
            });
          } else if (!person.isDeceased) {
            const ds = `${currentYear}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            events.push({
              date: ds,
              title: `🎂 ${fullName}${ageStr}`,
              group: 'people',
              color: 'bg-indigo-400/30'
            });
            const ds2 = `${currentYear+1}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const age2 = currentYear + 1 - birthYear;
            events.push({
              date: ds2,
              title: `🎂 ${fullName} — ${age2} ${getAgeWord(age2)}`,
              group: 'people',
              color: 'bg-indigo-400/30'
            });
          }
        }
      }
    } catch (e) {
      // ignore
    }
    callback();
  };

  const openDB = (dbName: string, version: number, cb: (db: IDBDatabase) => void, errCb?: () => void) => {
    try {
      const r = indexedDB.open(dbName, version);
      r.onsuccess = () => cb(r.result);
      r.onerror = () => { if (errCb) errCb(); };
    } catch (e) {
      if (errCb) errCb();
    }
  };

  const loadContactsEvents = (events: CalendarEvent[], callback: () => void) => {
    openDB('ContactsDB', 4, (db) => {
      if (!db.objectStoreNames.contains('people')) {
        callback();
        return;
      }
      const tx = db.transaction('people', 'readonly');
      const req = tx.objectStore('people').getAll();
      req.onsuccess = () => {
        const people = req.result || [];
        const cy = new Date().getFullYear();
        for (const p of people) {
          if (p.birthDateType === 'none') continue;
          let m: number = 1;
          let d: number = 1;
          let by: number | undefined;
          if (p.birthDateType === 'full' && p.birthDate) {
            const bd = new Date(p.birthDate);
            m = bd.getMonth() + 1;
            d = bd.getDate();
            by = bd.getFullYear();
          } else if (p.birthDateType === 'month-day' && p.birthMonth && p.birthDay) {
            m = p.birthMonth;
            d = p.birthDay;
          } else {
            continue;
          }
          const fn = [p.lastName, p.firstName, p.middleName].filter(Boolean).join(' ') || p.nickname || 'Без имени';
          const age = by ? cy - by : null;
          const as = age && age > 0 ? ` — ${age} ${getAgeWord(age)}` : '';
          const ds = `${cy}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          events.push({ date: ds, title: `🎂 ${fn}${as}`, group: 'people', color: 'bg-indigo-400/30' });
          const ds2 = `${cy+1}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          const age2 = by ? cy + 1 - by : null;
          const as2 = age2 && age2 > 0 ? ` — ${age2} ${getAgeWord(age2)}` : '';
          events.push({ date: ds2, title: `🎂 ${fn}${as2}`, group: 'people', color: 'bg-indigo-400/30' });
        }
        callback();
      };
      req.onerror = () => callback();
    }, callback);
  };

  const loadDonationEvents = (events: CalendarEvent[], callback: () => void) => {
    openDB('DonationDB', 1, (db) => {
      let done = 0;
      const total = 4;
      const check = () => { done++; if (done >= total) callback(); };
      
      const ls = (sn: string, proc: (items: any[]) => void) => {
        if (db.objectStoreNames.contains(sn)) {
          const tx = db.transaction(sn, 'readonly');
          const req = tx.objectStore(sn).getAll();
          req.onsuccess = () => { proc(req.result || []); check(); };
          req.onerror = () => check();
        } else {
          check();
        }
      };
      
      ls('bloodDonations', (items: any[]) => {
        const e: Record<string,string> = { blood:'🩸', plasma:'💧', platelets:'🧪', erythrocytes:'🔴', granulocytes:'⚪' };
        const n: Record<string,string> = { blood:'Кровь', plasma:'Плазма', platelets:'Тромбоциты', erythrocytes:'Эритроциты', granulocytes:'Гранулоциты' };
        for (const d of items) {
          events.push({
            date: d.date,
            title: `${e[d.type]||'🩸'} ${n[d.type]||d.type} ${d.isPaid?'💰':'💚'} — ${d.location}`,
            group: 'volunteering',
            color: 'bg-rose-400/30'
          });
        }
      });
      
      ls('boneMarrowDonations', (items: any[]) => {
        for (const d of items) {
          events.push({
            date: d.date,
            title: `${d.type==='stem_cells'?'🔬':'💉'} Костный мозг: ${d.type==='stem_cells'?'Стволовые клетки':'Костный мозг'} — ${d.location}`,
            group: 'volunteering',
            color: 'bg-red-400/30'
          });
        }
      });
      
      ls('organDonations', (items: any[]) => {
        const e: Record<string,string> = { living:'💚', posthumous:'🕊️', science:'🔬' };
        const n: Record<string,string> = { living:'Прижизненное', posthumous:'Посмертное', science:'Завещание науке' };
        for (const d of items) {
          events.push({
            date: d.date,
            title: `${e[d.type]||'🫀'} ${n[d.type]||d.type}${d.livingOrgan?' — '+d.livingOrgan:''}`,
            group: 'volunteering',
            color: 'bg-pink-400/30'
          });
          if (d.type === 'living' && d.livingDate) {
            events.push({
              date: d.livingDate,
              title: `🏥 Операция: ${d.livingOrgan||''} — ${d.livingHospital||''}`,
              group: 'volunteering',
              color: 'bg-pink-400/30'
            });
          }
        }
      });
      
      if (db.objectStoreNames.contains('userData')) {
        const tx = db.transaction('userData', 'readonly');
        const req = tx.objectStore('userData').get('boneMarrowRegistry');
        req.onsuccess = () => {
          if (req.result?.value?.registryDate) {
            events.push({
              date: req.result.value.registryDate,
              title: '💉 Вступление в реестр доноров костного мозга',
              group: 'volunteering',
              color: 'bg-amber-400/30'
            });
          }
          check();
        };
        req.onerror = () => check();
      } else {
        check();
      }
    }, callback);
  };

  const loadSocialEvents = (events: CalendarEvent[], callback: () => void) => {
    openDB('SocialVolunteeringDB', 1, (db) => {
      if (!db.objectStoreNames.contains('entries')) {
        callback();
        return;
      }
      const req = db.transaction('entries', 'readonly').objectStore('entries').getAll();
      req.onsuccess = () => {
        const e: Record<string,string> = { people:'👥', culture:'🎭', intellectual:'🧠' };
        const items = req.result || [];
        for (const d of items) {
          events.push({
            date: d.date,
            title: `${e[d.type]||'🤝'} ${d.organization} — ${d.location||''}`,
            group: 'volunteering',
            color: 'bg-emerald-400/30'
          });
        }
        callback();
      };
      req.onerror = () => callback();
    }, callback);
  };

  const loadNatureEvents = (events: CalendarEvent[], callback: () => void) => {
    openDB('NatureVolunteeringDB', 1, (db) => {
      if (!db.objectStoreNames.contains('entries')) {
        callback();
        return;
      }
      const req = db.transaction('entries', 'readonly').objectStore('entries').getAll();
      req.onsuccess = () => {
        const e: Record<string,string> = { animals:'🐾', nature:'🌿', ecology:'♻️' };
        const items = req.result || [];
        for (const d of items) {
          events.push({
            date: d.date,
            title: `${e[d.type]||'🌱'} ${d.organization} — ${d.location||''}`,
            group: 'volunteering',
            color: 'bg-green-400/30'
          });
        }
        callback();
      };
      req.onerror = () => callback();
    }, callback);
  };

  const loadBeautyEvents = (events: CalendarEvent[], callback: () => void) => {
    try {
      const rs = localStorage.getItem('daily_care_scheduled');
      if (rs) {
        const scheduled = JSON.parse(rs);
        for (const s of scheduled) {
          if (s.date) {
            const tl = s.timeOfDay === 'morning' ? '🌅 Утро' : 
                       s.timeOfDay === 'afternoon' ? '☀️ День' : 
                       s.timeOfDay === 'evening' ? '🌆 Вечер' : 
                       s.timeOfDay === 'night' ? '🌙 Ночь' : '';
            events.push({
              date: s.date,
              title: `${tl} ${s.procedureName}${s.location ? ' — ' + s.location : ''}`,
              group: 'beauty',
              color: 'bg-purple-400/30'
            });
          }
        }
      }
    } catch (e) {}
    
    try {
      const re = localStorage.getItem('daily_care_events');
      if (re) {
        const evts = JSON.parse(re);
        for (const e of evts) {
          if (e.date) {
            events.push({
              date: e.date,
              title: `💄 ${e.title}${e.location ? ' — ' + e.location : ''}${e.time ? ' в ' + e.time : ''}`,
              group: 'beauty',
              color: 'bg-fuchsia-400/30'
            });
          }
        }
      }
    } catch (e) {}
    
    try {
      const rc = localStorage.getItem('cleaning_scheduled');
      if (rc) {
        const scheduled = JSON.parse(rc);
        for (const s of scheduled) {
          if (s.date) {
            events.push({
              date: s.date,
              title: `🧹 ${s.taskName}`,
              group: 'beauty',
              color: 'bg-cyan-400/30'
            });
          }
        }
      }
    } catch (e) {}
    
    callback();
  };

  const getEventsForDate = (d: Date): CalendarEvent[] => {
    const ds = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return allEvents.filter(e => e.date === ds && (selectedGroup === 'all' || e.group === selectedGroup));
  };

  const changeDay = (delta: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  const changeWeek = (delta: number) => {
    const d = new Date(selectedWeekStart);
    d.setDate(d.getDate() + delta * 7);
    setSelectedWeekStart(d);
  };

  const changeMonth = (delta: number) => {
    const nm = selectedMonth + delta;
    if (nm < 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else if (nm > 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(nm);
    }
  };

  const pickDate = (day: number) => {
    setSelectedDate(new Date(pickerYear, pickerMonth, day));
    setShowDatePicker(false);
  };

  const pickWeek = (day: number) => {
    const d = new Date(pickerYear, pickerMonth, day);
    const dow = d.getDay();
    const diff = d.getDate() - dow + (dow === 0 ? -6 : 1);
    d.setDate(diff);
    setSelectedWeekStart(d);
    setShowWeekPicker(false);
  };

  const pickMonthVal = (month: number) => {
    setSelectedMonth(month);
    setSelectedYear(pickerYear);
    setShowMonthPicker(false);
  };

  const getGroupedEvents = (evts: CalendarEvent[]) => {
    const grouped: Record<string, { title: string; color: string }[]> = {};
    const names: Record<string, string> = {
      people: '👥 Люди',
      volunteering: '❤️ Волонтерство',
      beauty: '✨ Красота и уют',
      health: '💊 Здоровье',
      study: '📚 Учёба'
    };
    for (const e of evts) {
      const key = names[e.group] || e.group;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push({ title: e.title, color: e.color });
    }
    return grouped;
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gradient-to-br from-[#3d2e2e] to-[#2a1f1f] rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-[#5a4040]/50 shadow-2xl" onClick={e => e.stopPropagation()}>
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white">📅 Календарь</h2>
            <button onClick={loadAllEvents} className="text-sm px-2 py-1 bg-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/20" title="Обновить">🔄</button>
            {isLoadingEvents && <span className="text-white/50 text-sm animate-pulse">Загрузка...</span>}
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl">✕</button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {CALENDAR_GROUPS.map(g => (
            <button key={g.id} onClick={() => setSelectedGroup(g.id)}
              className={`px-3 py-1.5 rounded-full text-sm transition-all ${selectedGroup === g.id ? `bg-gradient-to-r ${g.color} text-white` : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
              {g.emoji} {g.name}
            </button>
          ))}
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => { setView('day'); setShowDatePicker(false); setShowWeekPicker(false); setShowMonthPicker(false); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'day' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
            📆 День
          </button>
          <button onClick={() => { setView('week'); setShowDatePicker(false); setShowWeekPicker(false); setShowMonthPicker(false); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'week' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
            📅 Неделя
          </button>
          <button onClick={() => { setView('month'); setShowDatePicker(false); setShowWeekPicker(false); setShowMonthPicker(false); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'month' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
            🗓️ Месяц
          </button>
        </div>

        {/* ДЕНЬ */}
        {view === 'day' && (
          <div className="mb-4">
            <button onClick={() => { setShowDatePicker(!showDatePicker); setPickerYear(selectedDate.getFullYear()); setPickerMonth(selectedDate.getMonth()); }}
              className="text-sm text-amber-400 hover:text-amber-300 underline">
              📅 Выбрать дату
            </button>
            {showDatePicker && (
              <div className="bg-[#2a1f1f] rounded-xl p-4 border border-[#5a4040]/50 mt-2">
                <div className="flex justify-between items-center mb-3">
                  <button onClick={() => { if (pickerMonth === 0) { setPickerMonth(11); setPickerYear(pickerYear - 1); } else setPickerMonth(pickerMonth - 1); }} className="text-white/60 hover:text-white">←</button>
                  <span className="text-white font-bold">{MONTHS[pickerMonth]} {pickerYear}</span>
                  <button onClick={() => { if (pickerMonth === 11) { setPickerMonth(0); setPickerYear(pickerYear + 1); } else setPickerMonth(pickerMonth + 1); }} className="text-white/60 hover:text-white">→</button>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {DAYS.map(d => <div key={d} className="text-center text-white/40 text-xs py-1">{d}</div>)}
                  {Array.from({ length: getFirstDayOfMonth(pickerYear, pickerMonth) }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: getDaysInMonth(pickerYear, pickerMonth) }).map((_, i) => (
                    <button key={i} onClick={() => pickDate(i + 1)}
                      className={`text-center py-2 rounded-lg text-sm transition-all ${i + 1 === selectedDate.getDate() && pickerMonth === selectedDate.getMonth() && pickerYear === selectedDate.getFullYear() ? 'bg-amber-500/50 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mt-3">
              <button onClick={() => changeDay(-1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">←</button>
              <h3 className={`text-xl font-bold ${isToday(selectedDate) ? 'text-amber-400' : 'text-white'}`}>{formatDate(selectedDate)}{isToday(selectedDate) && ' (сегодня)'}</h3>
              <button onClick={() => changeDay(1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">→</button>
            </div>
            <div className="space-y-3 mt-4">
              {getEventsForDate(selectedDate).length === 0 ? (
                <p className="text-white/40 text-center py-8">Нет событий</p>
              ) : (
                Object.entries(getGroupedEvents(getEventsForDate(selectedDate))).map(([gn, items]) => (
                  <div key={gn} className="space-y-1">
                    <h4 className="text-white font-bold text-sm">{gn}</h4>
                    {items.map((item, i) => (
                      <div key={i} className={`${item.color} rounded-xl p-3`}>
                        <p className="text-white text-sm">{item.title}</p>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* НЕДЕЛЯ */}
        {view === 'week' && (
          <div className="mb-4">
            <button onClick={() => { setShowWeekPicker(!showWeekPicker); setPickerYear(selectedWeekStart.getFullYear()); setPickerMonth(selectedWeekStart.getMonth()); }}
              className="text-sm text-amber-400 hover:text-amber-300 underline">
              📅 Выбрать неделю
            </button>
            {showWeekPicker && (
              <div className="bg-[#2a1f1f] rounded-xl p-4 border border-[#5a4040]/50 mt-2">
                <div className="flex justify-between items-center mb-3">
                  <button onClick={() => { if (pickerMonth === 0) { setPickerMonth(11); setPickerYear(pickerYear - 1); } else setPickerMonth(pickerMonth - 1); }} className="text-white/60 hover:text-white">←</button>
                  <span className="text-white font-bold">{MONTHS[pickerMonth]} {pickerYear}</span>
                  <button onClick={() => { if (pickerMonth === 11) { setPickerMonth(0); setPickerYear(pickerYear + 1); } else setPickerMonth(pickerMonth + 1); }} className="text-white/60 hover:text-white">→</button>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {DAYS.map(d => <div key={d} className="text-center text-white/40 text-xs py-1">{d}</div>)}
                  {Array.from({ length: getFirstDayOfMonth(pickerYear, pickerMonth) }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: getDaysInMonth(pickerYear, pickerMonth) }).map((_, i) => (
                    <button key={i} onClick={() => pickWeek(i + 1)} className="text-center py-2 rounded-lg text-sm transition-all hover:bg-white/10 hover:text-white text-white/60">{i + 1}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mt-3">
              <button onClick={() => changeWeek(-1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">←</button>
              <h3 className="text-lg font-bold text-white">
                {(() => {
                  const ws = new Date(selectedWeekStart);
                  const we = new Date(selectedWeekStart);
                  we.setDate(we.getDate() + 6);
                  return `${ws.getDate()} ${MONTHS[ws.getMonth()]} — ${we.getDate()} ${MONTHS[we.getMonth()]} ${we.getFullYear()}`;
                })()}
              </h3>
              <button onClick={() => changeWeek(1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">→</button>
            </div>
            <div className="grid grid-cols-7 gap-2 mt-4">
              {Array.from({ length: 7 }).map((_, i) => {
                const d = new Date(selectedWeekStart);
                d.setDate(d.getDate() + i);
                const evts = getEventsForDate(d);
                return (
                  <div key={i} className={`rounded-xl p-2 ${isToday(d) ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-white/5'}`}>
                    <p className={`text-xs font-medium mb-1 ${isToday(d) ? 'text-amber-400' : 'text-white/60'}`}>{DAYS[i]}, {d.getDate()} {MONTHS[d.getMonth()]}</p>
                    <div className="space-y-0.5">
                      {evts.map((e, j) => (
                        <div key={j} className={`${e.color} rounded px-1.5 py-0.5 text-white text-[10px] leading-tight break-words`}>{e.title}</div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* МЕСЯЦ */}
        {view === 'month' && (
          <div className="mb-4">
            <button onClick={() => { setShowMonthPicker(!showMonthPicker); setPickerYear(selectedYear); }}
              className="text-sm text-amber-400 hover:text-amber-300 underline">
              📅 Выбрать месяц
            </button>
            {showMonthPicker && (
              <div className="bg-[#2a1f1f] rounded-xl p-4 border border-[#5a4040]/50 mt-2">
                <div className="flex justify-between items-center mb-3">
                  <button onClick={() => setPickerYear(pickerYear - 1)} className="text-white/60 hover:text-white">←</button>
                  <span className="text-white font-bold">{pickerYear}</span>
                  <button onClick={() => setPickerYear(pickerYear + 1)} className="text-white/60 hover:text-white">→</button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {MONTHS.map((m, i) => (
                    <button key={i} onClick={() => pickMonthVal(i)} className={`py-3 rounded-lg text-sm transition-all ${i === selectedMonth && pickerYear === selectedYear ? 'bg-amber-500/50 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>{m.substring(0, 3)}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mt-3">
              <button onClick={() => changeMonth(-1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">←</button>
              <h3 className="text-xl font-bold text-white">{MONTHS[selectedMonth]} {selectedYear}</h3>
              <button onClick={() => changeMonth(1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">→</button>
            </div>
            <div className="mt-4">
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map(d => <div key={d} className="text-center text-white/40 text-xs py-2">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: getFirstDayOfMonth(selectedYear, selectedMonth) }).map((_, i) => <div key={`e${i}`} className="bg-white/[0.02]" />)}
                {Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }).map((_, i) => {
                  const d = new Date(selectedYear, selectedMonth, i + 1);
                  const evts = getEventsForDate(d);
                  return (
                    <div key={i} className={`aspect-square rounded-lg p-1 flex flex-col items-start justify-start ${isToday(d) ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-white/5 hover:bg-white/10'}`}>
                      <span className={`text-xs mb-0.5 ${isToday(d) ? 'text-amber-400 font-bold' : 'text-white/70'}`}>{i + 1}</span>
                      <div className="space-y-0.5 w-full">
                        {evts.map((e, j) => (
                          <div key={j} className={`${e.color} rounded px-1 py-0.5 text-white text-[9px] leading-tight break-words`}>{e.title}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}