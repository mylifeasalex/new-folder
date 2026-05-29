'use client';

import { useState } from 'react';

interface Friend {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
  lastSeen?: string;
  groups: string[];
}

interface FriendGroup {
  id: string;
  name: string;
  color: string;
}

const DEMO_FRIEND_GROUPS: FriendGroup[] = [
  { id: 'all', name: 'Все друзья', color: 'from-blue-500 to-cyan-500' },
  { id: 'family', name: 'Семья', color: 'from-emerald-500 to-teal-500' },
  { id: 'friends', name: 'Друзья', color: 'from-purple-500 to-pink-500' },
  { id: 'work', name: 'Работа', color: 'from-amber-500 to-orange-500' },
];

const DEMO_FRIENDS: Friend[] = [
  { id: '1', name: 'Анна Петрова', avatar: '👩', online: true, groups: ['family', 'friends'] },
  { id: '2', name: 'Дмитрий Иванов', avatar: '👨', online: false, lastSeen: 'был 5 мин назад', groups: ['friends', 'work'] },
  { id: '3', name: 'Елена Смирнова', avatar: '👩‍🦰', online: true, groups: ['friends'] },
  { id: '4', name: 'Михаил Кузнецов', avatar: '👨‍💼', online: false, lastSeen: 'был 2 часа назад', groups: ['work'] },
  { id: '5', name: 'Ольга Волкова', avatar: '👩‍🎨', online: true, groups: ['friends'] },
  { id: '6', name: 'Игорь Морозов', avatar: '🧔', online: false, lastSeen: 'вчера', groups: ['family'] },
  { id: '7', name: 'Наталья Соколова', avatar: '👩‍⚕️', online: true, groups: ['work'] },
];

export function FriendsTab() {
  const [friends] = useState<Friend[]>(DEMO_FRIENDS);
  const [friendGroups] = useState<FriendGroup[]>(DEMO_FRIEND_GROUPS);
  const [selectedFriendGroup, setSelectedFriendGroup] = useState('all');
  const [friendSearchQuery, setFriendSearchQuery] = useState('');

  const filteredFriends = friends.filter(friend => {
    const matchesGroup = selectedFriendGroup === 'all' || friend.groups.includes(selectedFriendGroup);
    const matchesSearch = friend.name.toLowerCase().includes(friendSearchQuery.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  return (
    <div className="py-8 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-6">Друзья</h2>
        
        <div className="mb-6">
          <input
            type="text"
            value={friendSearchQuery}
            onChange={(e) => setFriendSearchQuery(e.target.value)}
            placeholder="Поиск друзей..."
            className="w-full max-w-md bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-blue-500"
          />
        </div>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {friendGroups.map((group) => (
            <button
              key={group.id}
              onClick={() => setSelectedFriendGroup(group.id)}
              className={`px-4 py-2 rounded-full transition-all ${
                selectedFriendGroup === group.id
                  ? `bg-gradient-to-r ${group.color} text-white shadow-lg`
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {group.name}
            </button>
          ))}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredFriends.map((friend) => (
            <div key={friend.id} className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20 hover:border-white/30 transition-all group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  {friend.avatar}
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold text-lg">{friend.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-2 h-2 rounded-full ${friend.online ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                    <span className="text-xs text-white/60">
                      {friend.online ? 'онлайн' : friend.lastSeen || 'офлайн'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 px-3 py-2 bg-blue-600/50 hover:bg-blue-600 rounded-lg text-white text-sm transition-all">
                  💬 Написать
                </button>
                <button className="px-3 py-2 bg-green-600/50 hover:bg-green-600 rounded-lg text-white text-sm transition-all">
                  📞
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}