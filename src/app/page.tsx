'use client';

import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MainPage } from './components/MainPage';
import { FriendsTab } from './components/FriendsTab';
import { MessagesTab } from './components/MessagesTab';
import { GroupsTab } from './components/GroupsTab';
import { CalendarModal } from './components/CalendarModal';
import { TodoModal } from './components/TodoModal';

// Типы — прямо здесь, для простоты
type StatusType = 'red' | 'yellow' | 'green';
type CalendarView = 'day' | 'week' | 'month';

// ==================== КОМПОНЕНТЫ-КНОПКИ ====================

function CalendarButton({ onClick }: { onClick: () => void }) {
  const today = new Date().getDate();
  return (
    <button onClick={onClick} className="fixed left-4 top-20 z-30 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:scale-110 hover:bg-white/20 transition-all duration-300 border border-white/20 shadow-xl" title="Календарь">
      <div className="text-center leading-none">
        <span className="text-white font-bold text-lg block">{today}</span>
        <span className="text-white/50 text-[10px] block -mt-1">📅</span>
      </div>
    </button>
  );
}

function TodoButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="fixed left-4 top-36 z-30 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:scale-110 hover:bg-white/20 transition-all duration-300 border border-white/20 shadow-xl" title="Заметки">
      <span className="text-white text-xl">📝</span>
    </button>
  );
}

// ==================== ГЛАВНЫЙ КОМПОНЕНТ ====================

export default function Home() {
  const [activeTab, setActiveTab] = useState<'main' | 'friends' | 'messages' | 'groups'>('main');
  const [currentYear, setCurrentYear] = useState('');
  const [booksCount, setBooksCount] = useState(0);
  const [moviesCount, setMoviesCount] = useState(0);
  const [musicCount, setMusicCount] = useState(0);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTodo, setShowTodo] = useState(false);

  useEffect(() => {
    const updateCounts = () => {
      if (typeof window !== 'undefined') {
        try {
          const books = JSON.parse(localStorage.getItem('books') || '[]');
          const study = JSON.parse(localStorage.getItem('study') || '[]');
          const comics = JSON.parse(localStorage.getItem('comics') || '[]');
          setBooksCount(books.length + study.length + comics.length);
          const movies = JSON.parse(localStorage.getItem('movies') || '[]');
          const cartoons = JSON.parse(localStorage.getItem('cartoons') || '[]');
          const series = JSON.parse(localStorage.getItem('series') || '[]');
          setMoviesCount(movies.length + cartoons.length + series.length);
          const concerts = JSON.parse(localStorage.getItem('concerts') || '[]');
          setMusicCount(concerts.length);
        } catch {}
      }
    };
    setCurrentYear(new Date().getFullYear().toString());
    updateCounts();
    const interval = setInterval(updateCounts, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900/50 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/50 via-amber-900/20 to-slate-900/50"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-600/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      
      <CalendarButton onClick={() => setShowCalendar(true)} />
      <TodoButton onClick={() => setShowTodo(true)} />
      
      <div className="relative z-10">
        <Header activeTab={activeTab} onTabChange={setActiveTab} />
        {activeTab === 'main' && <MainPage currentYear={currentYear} moviesCount={moviesCount} booksCount={booksCount} musicCount={musicCount} />}
        {activeTab === 'friends' && <FriendsTab />}
        {activeTab === 'messages' && <MessagesTab />}
        {activeTab === 'groups' && <GroupsTab />}
      </div>

      {showCalendar && <CalendarModal onClose={() => setShowCalendar(false)} />}
      {showTodo && <TodoModal onClose={() => setShowTodo(false)} />}
    </div>
  );
}