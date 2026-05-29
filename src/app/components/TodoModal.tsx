'use client';

import { useState, useEffect } from 'react';

type TodoView = 'day' | 'week' | 'month';

interface TodoItem {
  id: string;
  text: string;
  group: string;
  completed: boolean;
  date?: string;
  weekStart?: string;
  month?: string;
  createdAt: string;
}

interface TodoGroup {
  id: string;
  name: string;
  emoji: string;
}

const DEFAULT_TODO_GROUPS: TodoGroup[] = [
  { id: 'work', name: 'Работа', emoji: '💼' },
  { id: 'study', name: 'Учёба', emoji: '📚' },
  { id: 'home', name: 'Дом', emoji: '🏠' },
  { id: 'health', name: 'Здоровье', emoji: '💪' },
  { id: 'other', name: 'Другое', emoji: '📌' },
];

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const DAYS_OF_WEEK = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const sortGroupsWithOtherLast = (groups: TodoGroup[]): TodoGroup[] => {
  const other = groups.find(g => g.id === 'other');
  const rest = groups.filter(g => g.id !== 'other');
  return [...rest, ...(other ? [other] : [])];
};

interface TodoModalProps {
  onClose: () => void;
}

export function TodoModal({ onClose }: TodoModalProps) {
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('todos');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  
  const [todoGroups, setTodoGroups] = useState<TodoGroup[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('todoGroups');
      if (saved) {
        const groups = JSON.parse(saved);
        return sortGroupsWithOtherLast(groups);
      }
      return DEFAULT_TODO_GROUPS;
    }
    return DEFAULT_TODO_GROUPS;
  });
  
  const [view, setView] = useState<TodoView>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedWeekStart, setSelectedWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  });
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoGroup, setNewTodoGroup] = useState('other');
  const [showEditGroups, setShowEditGroups] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState('');
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupEmoji, setNewGroupEmoji] = useState('📌');
  const [draggingGroupId, setDraggingGroupId] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem('todos', JSON.stringify(todos)); }, [todos]);
  useEffect(() => { localStorage.setItem('todoGroups', JSON.stringify(todoGroups)); }, [todoGroups]);

  const formatDate = (date: Date) => {
    const dayOfWeek = DAYS_OF_WEEK[date.getDay()];
    const rest = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    return `${dayOfWeek}, ${rest}`;
  };

  const getDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  
  const getWeekKey = (start: Date) => {
    const d = new Date(start);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  
  const getMonthKey = (year: number, month: number) => `${year}-${String(month+1).padStart(2,'0')}`;

  const getFilteredTodos = (): TodoItem[] => {
    if (view === 'day') return todos.filter(t => t.date === getDateKey(selectedDate));
    if (view === 'week') return todos.filter(t => t.weekStart === getWeekKey(selectedWeekStart));
    return todos.filter(t => t.month === getMonthKey(selectedYear, selectedMonth));
  };

  const addTodo = () => {
    if (!newTodoText.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text: newTodoText,
      group: newTodoGroup,
      completed: false,
      date: view === 'day' ? getDateKey(selectedDate) : undefined,
      weekStart: view === 'week' ? getWeekKey(selectedWeekStart) : undefined,
      month: view === 'month' ? getMonthKey(selectedYear, selectedMonth) : undefined,
      createdAt: new Date().toISOString(),
    };
    setTodos([...todos, newTodo]);
    setNewTodoText('');
  };

  const toggleTodo = (id: string) => setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const deleteTodo = (id: string) => setTodos(todos.filter(t => t.id !== id));
  
  const addGroup = () => {
    if (!newGroupName.trim()) return;
    const newGroup: TodoGroup = { id: Date.now().toString(), name: newGroupName, emoji: newGroupEmoji };
    const groupsWithoutOther = todoGroups.filter(g => g.id !== 'other');
    const other = todoGroups.find(g => g.id === 'other');
    const updated = [...groupsWithoutOther, newGroup, ...(other ? [other] : [])];
    setTodoGroups(updated);
    setNewGroupName(''); setNewGroupEmoji('📌'); setShowAddGroup(false);
  };
  
  const saveEditGroup = (id: string) => {
    setTodoGroups(prev => {
      const updated = prev.map(g => g.id === id ? { ...g, name: editingGroupName } : g);
      return sortGroupsWithOtherLast(updated);
    });
    setEditingGroupId(null);
  };
  
  const deleteGroup = (id: string) => {
    if (id === 'other') return;
    setTodoGroups(prev => sortGroupsWithOtherLast(prev.filter(g => g.id !== id)));
    setTodos(prev => prev.map(t => t.group === id ? { ...t, group: 'other' } : t));
  };

  const moveGroup = (groupId: string, direction: 'up' | 'down') => {
    setTodoGroups(prev => {
      const groupsWithoutOther = prev.filter(g => g.id !== 'other');
      const other = prev.find(g => g.id === 'other');
      const index = groupsWithoutOther.findIndex(g => g.id === groupId);
      if (index === -1) return prev;
      
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= groupsWithoutOther.length) return prev;
      
      const newGroups = [...groupsWithoutOther];
      [newGroups[index], newGroups[swapIndex]] = [newGroups[swapIndex], newGroups[index]];
      
      return [...newGroups, ...(other ? [other] : [])];
    });
  };

  const handleGroupDragStart = (groupId: string) => setDraggingGroupId(groupId);
  const handleGroupDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleGroupDrop = (targetGroupId: string) => {
    if (!draggingGroupId || draggingGroupId === targetGroupId || targetGroupId === 'other') {
      setDraggingGroupId(null);
      return;
    }
    
    setTodoGroups(prev => {
      const groupsWithoutOther = prev.filter(g => g.id !== 'other');
      const other = prev.find(g => g.id === 'other');
      const oldIndex = groupsWithoutOther.findIndex(g => g.id === draggingGroupId);
      const newIndex = groupsWithoutOther.findIndex(g => g.id === targetGroupId);
      
      if (oldIndex === -1 || newIndex === -1) return prev;
      
      const newGroups = [...groupsWithoutOther];
      const [dragged] = newGroups.splice(oldIndex, 1);
      newGroups.splice(newIndex, 0, dragged);
      
      return [...newGroups, ...(other ? [other] : [])];
    });
    
    setDraggingGroupId(null);
  };

  const changeDay = (delta: number) => { const d = new Date(selectedDate); d.setDate(d.getDate() + delta); setSelectedDate(d); };
  const changeWeek = (delta: number) => { const d = new Date(selectedWeekStart); d.setDate(d.getDate() + delta * 7); setSelectedWeekStart(d); };
  const changeMonth = (delta: number) => { const nm = selectedMonth + delta; if (nm < 0) { setSelectedMonth(11); setSelectedYear(selectedYear - 1); } else if (nm > 11) { setSelectedMonth(0); setSelectedYear(selectedYear + 1); } else setSelectedMonth(nm); };

  const getGroupEmoji = (groupId: string) => todoGroups.find(g => g.id === groupId)?.emoji || '📌';
  const getGroupName = (groupId: string) => todoGroups.find(g => g.id === groupId)?.name || 'Другое';
  const getGroupColor = (groupId: string) => {
    const colors: Record<string, string> = {
      work: 'border-l-blue-500', study: 'border-l-indigo-500', home: 'border-l-amber-500',
      health: 'border-l-green-500', other: 'border-l-gray-500'
    };
    return colors[groupId] || 'border-l-purple-500';
  };

  const getWeekRange = () => {
    const start = new Date(selectedWeekStart);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${start.getDate()} ${MONTHS[start.getMonth()]} ${start.getFullYear()} — ${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  };

  const filteredTodos = getFilteredTodos();
  const groupedTodos: Record<string, TodoItem[]> = {};
  filteredTodos.forEach(t => { if (!groupedTodos[t.group]) groupedTodos[t.group] = []; groupedTodos[t.group].push(t); });

  const orderedGroupIds = todoGroups.map(g => g.id);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gradient-to-br from-[#3d2e2e] to-[#2a1f1f] rounded-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-[#5a4040]/50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">📝 Заметки</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl transition-colors">✕</button>
        </div>

        <div className="flex gap-2 mb-4">
          <button onClick={() => setView('day')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'day' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>📆 День</button>
          <button onClick={() => setView('week')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'week' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>📅 Неделя</button>
          <button onClick={() => setView('month')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'month' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>🗓️ Месяц</button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <button onClick={() => view === 'day' ? changeDay(-1) : view === 'week' ? changeWeek(-1) : changeMonth(-1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">←</button>
          <h3 className="text-lg font-bold text-white">
            {view === 'day' ? formatDate(selectedDate) : view === 'week' ? getWeekRange() : `${MONTHS[selectedMonth]} ${selectedYear}`}
          </h3>
          <button onClick={() => view === 'day' ? changeDay(1) : view === 'week' ? changeWeek(1) : changeMonth(1)} className="px-3 py-1 bg-white/10 rounded-lg text-white hover:bg-white/20">→</button>
        </div>

        <div className="flex gap-2 mb-4">
          <input type="text" value={newTodoText} onChange={(e) => setNewTodoText(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTodo()} placeholder="Новая задача..." className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-500" />
          <select value={newTodoGroup} onChange={(e) => setNewTodoGroup(e.target.value)} className="bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm">
            {todoGroups.map(g => <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>)}
          </select>
          <button onClick={addTodo} className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white font-medium">+</button>
        </div>

        <div className="mb-4">
          <button onClick={() => setShowEditGroups(!showEditGroups)} className="text-white/50 hover:text-white text-xs flex items-center gap-1 transition-colors">
            <span>{showEditGroups ? '▼' : '▶'}</span> Группы ({todoGroups.length})
          </button>
          
          {showEditGroups && (
            <div className="mt-2 p-3 bg-white/5 rounded-lg border border-white/10">
              <div className="flex flex-wrap gap-2">
                {todoGroups.filter(g => g.id !== 'other').map(g => (
                  <div key={g.id} 
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg ${draggingGroupId === g.id ? 'opacity-50' : ''} ${editingGroupId !== g.id ? 'cursor-grab active:cursor-grabbing' : ''}`}
                    draggable={editingGroupId !== g.id}
                    onDragStart={() => handleGroupDragStart(g.id)}
                    onDragOver={handleGroupDragOver}
                    onDrop={() => handleGroupDrop(g.id)}
                  >
                    {editingGroupId === g.id ? (
                      <input type="text" value={editingGroupName} onChange={(e) => setEditingGroupName(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && saveEditGroup(g.id)} onBlur={() => saveEditGroup(g.id)} className="bg-white/10 border border-white/20 rounded px-2 py-0.5 text-white text-xs w-20" autoFocus />
                    ) : (
                      <>
                        <span className="text-xs text-white/70">{g.emoji} {g.name}</span>
                        <button onClick={() => moveGroup(g.id, 'up')} className="text-white/30 hover:text-white text-[10px]" title="Выше">▲</button>
                        <button onClick={() => moveGroup(g.id, 'down')} className="text-white/30 hover:text-white text-[10px]" title="Ниже">▼</button>
                        <button onClick={() => { setEditingGroupId(g.id); setEditingGroupName(g.name); }} className="text-white/30 hover:text-white text-[10px]">✏️</button>
                        <button onClick={() => deleteGroup(g.id)} className="text-white/30 hover:text-red-400 text-[10px]">×</button>
                      </>
                    )}
                  </div>
                ))}
                <span className="text-xs text-white/50 px-2 py-1 bg-white/5 rounded-lg">{getGroupEmoji('other')} {getGroupName('other')}</span>
                
                {showAddGroup ? (
                  <div className="flex items-center gap-1">
                    <input type="text" value={newGroupEmoji} onChange={(e) => setNewGroupEmoji(e.target.value)} className="bg-white/10 border border-white/20 rounded px-1 py-0.5 text-white text-xs w-8 text-center" maxLength={2} />
                    <input type="text" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addGroup()} className="bg-white/10 border border-white/20 rounded px-2 py-0.5 text-white text-xs w-20" placeholder="Название" autoFocus />
                    <button onClick={addGroup} className="text-green-400 text-xs">✓</button>
                    <button onClick={() => setShowAddGroup(false)} className="text-red-400 text-xs">✕</button>
                  </div>
                ) : (
                  <button onClick={() => setShowAddGroup(true)} className="text-white/50 hover:text-white text-xs px-2 py-1 bg-white/5 rounded-lg">+ группа</button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {Object.keys(groupedTodos).length === 0 ? (
            <p className="text-white/40 text-center py-8">Нет задач</p>
          ) : (
            orderedGroupIds.map(groupId => {
              const items = groupedTodos[groupId];
              if (!items || items.length === 0) return null;
              return (
                <div key={groupId}>
                  <h4 className="text-white/70 text-sm font-medium mb-2">{getGroupEmoji(groupId)} {getGroupName(groupId)}</h4>
                  <div className="space-y-1">
                    {items.map(todo => (
                      <div key={todo.id} className={`flex items-center gap-3 p-2 rounded-lg bg-white/5 border-l-2 ${getGroupColor(todo.group)}`}>
                        <button onClick={() => toggleTodo(todo.id)} className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${todo.completed ? 'bg-green-500 border-green-500' : 'border-white/30 hover:border-white/60'}`}>
                          {todo.completed && <span className="text-white text-xs">✓</span>}
                        </button>
                        <span className={`flex-1 text-sm ${todo.completed ? 'text-white/30 line-through' : 'text-white'}`}>{todo.text}</span>
                        <button onClick={() => deleteTodo(todo.id)} className="text-white/30 hover:text-red-400 text-xs">✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}