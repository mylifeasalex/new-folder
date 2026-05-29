import Link from 'next/link';
import { useState, useEffect } from 'react';

function ProfileButton() {
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('personalData_v3');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.photo) setPhoto(data.photo);
      }
    } catch {}
  }, []);

  const handleLogout = async () => {
    const { supabase } = await import('../lib/supabase');
    await supabase.auth.signOut();
    window.location.href = '/auth';
  };

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/i/personal-data"
        className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center hover:scale-110 transition-all border-2 border-white/20 overflow-hidden"
        title="Личные данные"
      >
        {photo ? (
          <img src={photo} alt="Моё фото" className="w-full h-full object-cover" />
        ) : (
          <span className="text-lg">👤</span>
        )}
      </Link>
        <button
        onClick={handleLogout}
        className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/30 flex items-center justify-center text-white/30 hover:text-white text-[10px] font-medium transition-all"
        title="Выйти"
      >
        Exit
      </button>
    </div>
  );
}

function DateTimeDisplay() {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  
  const dayOfWeek = days[dateTime.getDay()];
  const day = dateTime.getDate();
  const month = months[dateTime.getMonth()];
  const year = dateTime.getFullYear();
  const time = dateTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const cityName = timezone.split('/').pop()?.replace('_', ' ') || timezone;

  return (
    <div className="text-right">
      <p className="text-white text-xs leading-tight">{dayOfWeek}, {day} {month} {year}</p>
      <p className="text-white/60 text-[10px] leading-tight">{time} • {cityName}</p>
    </div>
  );
}

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: 'main' | 'friends' | 'messages' | 'groups') => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-black/60 backdrop-blur-md border-b border-white/10">
      <div className="flex justify-center items-center gap-1 px-4 py-2 relative">
        <button onClick={() => onTabChange('main')} className={`px-6 py-2 rounded-full transition-all duration-300 text-sm font-medium ${activeTab==='main'?'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg':'text-white/70 hover:text-white hover:bg-white/10'}`}>🏠 Главная</button>
        <button onClick={() => onTabChange('friends')} className={`px-6 py-2 rounded-full transition-all duration-300 text-sm font-medium ${activeTab==='friends'?'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg':'text-white/70 hover:text-white hover:bg-white/10'}`}>👥 Друзья</button>
        <button onClick={() => onTabChange('messages')} className={`px-6 py-2 rounded-full transition-all duration-300 text-sm font-medium ${activeTab==='messages'?'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg':'text-white/70 hover:text-white hover:bg-white/10'}`}>💬 Сообщения</button>
        <button onClick={() => onTabChange('groups')} className={`px-6 py-2 rounded-full transition-all duration-300 text-sm font-medium ${activeTab==='groups'?'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg':'text-white/70 hover:text-white hover:bg-white/10'}`}>👥 Сообщества</button>
        
        <div className="absolute right-4 flex items-center gap-3">
          <DateTimeDisplay />
          <ProfileButton />
        </div>
      </div>
    </div>
  );
}