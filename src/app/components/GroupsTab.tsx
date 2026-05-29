'use client';

import { useState } from 'react';

interface Group {
  id: string;
  name: string;
  avatar: string;
  description: string;
  members: number;
  isJoined: boolean;
  createdBy: string;
}

const DEMO_GROUPS: Group[] = [
  { id: '1', name: 'Киноманы', avatar: '🎬', description: 'Обсуждение фильмов и сериалов', members: 1234, isJoined: true, createdBy: '1' },
  { id: '2', name: 'Книжный клуб', avatar: '📚', description: 'Читаем и обсуждаем книги', members: 856, isJoined: false, createdBy: '2' },
  { id: '3', name: 'Путешественники', avatar: '✈️', description: 'Маршруты, советы, впечатления', members: 2341, isJoined: true, createdBy: '3' },
  { id: '4', name: 'IT сообщество', avatar: '💻', description: 'Технологии, разработка, карьера', members: 3421, isJoined: false, createdBy: '4' },
];

export function GroupsTab() {
  const [groups, setGroups] = useState<Group[]>(DEMO_GROUPS);
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newGroupAvatar, setNewGroupAvatar] = useState('🌟');

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(groupSearchQuery.toLowerCase())
  );

  const toggleGroupJoin = (groupId: string) => {
    setGroups(groups.map(g => g.id === groupId ? { ...g, isJoined: !g.isJoined, members: g.isJoined ? g.members - 1 : g.members + 1 } : g));
  };

  const createGroup = () => {
    if (!newGroupName.trim()) return;
    setGroups([{ id: Date.now().toString(), name: newGroupName, avatar: newGroupAvatar, description: newGroupDescription, members: 1, isJoined: true, createdBy: 'current' }, ...groups]);
    setShowCreateGroup(false);
    setNewGroupName('');
    setNewGroupDescription('');
    setNewGroupAvatar('🌟');
  };

  return (
    <div className="py-8 px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-white">Сообщества</h2>
          <button onClick={() => setShowCreateGroup(true)} className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white hover:from-blue-500 hover:to-purple-500 transition-all">+ Создать сообщество</button>
        </div>
        <div className="mb-6">
          <input type="text" value={groupSearchQuery} onChange={e => setGroupSearchQuery(e.target.value)} placeholder="Поиск сообществ..." className="w-full max-w-md bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-blue-500" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGroups.map(group => (
            <div key={group.id} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:border-white/30 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center text-3xl">{group.avatar}</div>
                <div className="flex-1"><h3 className="text-white font-semibold text-lg">{group.name}</h3><p className="text-xs text-white/60 mt-1">{group.members} участников</p></div>
              </div>
              <p className="text-white/80 text-sm mb-4">{group.description}</p>
              <button onClick={() => toggleGroupJoin(group.id)} className={`w-full px-4 py-2 rounded-xl transition-all ${group.isJoined ? 'bg-red-600/50 hover:bg-red-600 text-white' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white'}`}>{group.isJoined ? 'Выйти' : 'Вступить'}</button>
            </div>
          ))}
        </div>
      </div>
      {showCreateGroup && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
            <h3 className="text-xl font-bold text-white mb-4">Создать сообщество</h3>
            <input type="text" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="Название" className="w-full mb-3 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white" />
            <input type="text" value={newGroupAvatar} onChange={e => setNewGroupAvatar(e.target.value)} placeholder="Эмодзи (🌟)" className="w-full mb-3 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white" />
            <textarea value={newGroupDescription} onChange={e => setNewGroupDescription(e.target.value)} placeholder="Описание" className="w-full mb-4 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white" rows={3} />
            <div className="flex gap-3">
              <button onClick={createGroup} className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white">Создать</button>
              <button onClick={() => setShowCreateGroup(false)} className="flex-1 px-4 py-2 bg-white/10 rounded-xl text-white">Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}