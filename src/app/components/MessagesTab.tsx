'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  chatId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  isMine: boolean;
  type: 'text' | 'photo' | 'video' | 'file' | 'voice';
  mediaUrl?: string;
}

interface Chat {
  id: string;
  type: 'private' | 'group' | 'notes';
  name: string;
  avatar: string;
  participants: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  isNotes?: boolean;
  notesGroups?: NoteGroup[];
}

interface NoteGroup {
  id: string;
  name: string;
  notes: Note[];
}

interface Note {
  id: string;
  text: string;
  type: 'text' | 'photo' | 'video' | 'file';
  mediaUrl?: string;
  timestamp: string;
}

const DEMO_CHATS: Chat[] = [
  { id: '1', type: 'private', name: 'Анна Петрова', avatar: '👩', participants: ['1'], lastMessage: 'Привет!', lastMessageTime: '10:30' },
  { id: '2', type: 'private', name: 'Дмитрий Иванов', avatar: '👨', participants: ['2'], lastMessage: 'Созвонимся?', lastMessageTime: '09:15' },
  { id: '3', type: 'group', name: 'Друзья', avatar: '👥', participants: ['1', '2', '3'], lastMessage: 'Встреча в субботу?', lastMessageTime: 'вчера' },
  { id: 'notes', type: 'notes', name: 'Мои заметки', avatar: '📝', participants: [], isNotes: true, notesGroups: [] },
];

const DEMO_MESSAGES: Message[] = [
  { id: '1', chatId: '1', userId: '1', userName: 'Анна Петрова', userAvatar: '👩', text: 'Привет! Как дела?', timestamp: '10:30', isMine: false, type: 'text' },
  { id: '2', chatId: '1', userId: 'current', userName: 'Я', userAvatar: '😊', text: 'Привет! Отлично, спасибо!', timestamp: '10:31', isMine: true, type: 'text' },
  { id: '3', chatId: '2', userId: '2', userName: 'Дмитрий Иванов', userAvatar: '👨', text: 'Созвонимся в 15:00?', timestamp: '09:15', isMine: false, type: 'text' },
];

export function MessagesTab() {
  const [chats] = useState<Chat[]>(DEMO_CHATS);
  const [messages, setMessages] = useState<Message[]>(DEMO_MESSAGES);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [showNotesGroups, setShowNotesGroups] = useState(false);
  const [newNoteGroupName, setNewNoteGroupName] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const [selectedNoteGroup, setSelectedNoteGroup] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getChatMessages = () => messages.filter(m => m.chatId === selectedChat);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedChat]);

  const sendMessage = () => {
    if (!newMessageText.trim() || !selectedChat) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      chatId: selectedChat,
      userId: 'current',
      userName: 'Я',
      userAvatar: '😊',
      text: newMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      type: 'text'
    };
    setMessages([...messages, newMsg]);
    setNewMessageText('');
  };

  const createNoteGroup = () => {
    if (!newNoteGroupName.trim()) return;
    const nc = chats.find(c => c.id === 'notes');
    if (nc?.isNotes) {
      nc.notesGroups = [...(nc.notesGroups || []), { id: Date.now().toString(), name: newNoteGroupName, notes: [] }];
      setNewNoteGroupName('');
      setShowNotesGroups(false);
    }
  };

  const addNote = () => {
    if (!newNoteText.trim() || !selectedNoteGroup) return;
    const nc = chats.find(c => c.id === 'notes');
    if (nc?.isNotes && nc.notesGroups) {
      const g = nc.notesGroups.find(g => g.id === selectedNoteGroup);
      if (g) {
        g.notes.push({ id: Date.now().toString(), text: newNoteText, type: 'text', timestamp: new Date().toLocaleString() });
        setNewNoteText('');
      }
    }
  };

  return (
    <div className="py-8 px-8 h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto h-full bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 overflow-hidden flex">
        <div className="w-80 border-r border-white/20 overflow-y-auto">
          <div className="p-4 border-b border-white/20 flex justify-between items-center">
            <h3 className="text-white font-semibold">Диалоги</h3>
            <button onClick={() => setShowNotesGroups(!showNotesGroups)} className={`text-sm px-2 py-1 rounded-lg transition-all ${showNotesGroups ? 'bg-purple-600/50' : 'bg-white/10'}`}>📝</button>
          </div>
          {!showNotesGroups ? (
            chats.filter(c => !c.isNotes).map(chat => (
              <button key={chat.id} onClick={() => setSelectedChat(chat.id)} className={`w-full p-4 flex items-center gap-3 hover:bg-white/10 transition-all text-left ${selectedChat === chat.id ? 'bg-white/10' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xl">{chat.avatar}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium">{chat.name}</p>
                  <p className="text-xs text-white/50 truncate">{chat.lastMessage || 'Нет сообщений'}</p>
                </div>
                {chat.lastMessageTime && <span className="text-xs text-white/40">{chat.lastMessageTime}</span>}
              </button>
            ))
          ) : (
            <div className="p-3">
              <div className="flex gap-2 mb-3">
                <input type="text" value={newNoteGroupName} onChange={e => setNewNoteGroupName(e.target.value)} placeholder="Название группы" className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm" />
                <button onClick={createNoteGroup} className="px-3 py-2 bg-purple-600/50 rounded-lg text-white text-sm">+</button>
              </div>
              {chats.find(c => c.id === 'notes')?.notesGroups?.map(group => (
                <button key={group.id} onClick={() => { setSelectedNoteGroup(group.id); setSelectedChat('notes'); }} className={`w-full p-3 rounded-lg text-left transition-all mb-2 ${selectedNoteGroup === group.id ? 'bg-purple-600/50' : 'hover:bg-white/10'}`}>
                  <div className="flex items-center gap-2"><span>📁</span><span className="text-white">{group.name}</span><span className="text-xs text-white/40 ml-auto">{group.notes.length}</span></div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex-1 flex flex-col">
          {selectedChat && !showNotesGroups ? (
            <>
              <div className="p-4 border-b border-white/20"><h3 className="text-white font-semibold">{chats.find(c => c.id === selectedChat)?.name}</h3></div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {getChatMessages().map(msg => (
                  <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl ${msg.isMine ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white'}`}>
                      {!msg.isMine && <p className="text-xs text-white/60 mb-1">{msg.userName}</p>}
                      <p className="text-sm">{msg.text}</p>
                      <p className="text-xs mt-1 opacity-70">{msg.timestamp}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-white/20">
                <div className="flex gap-3">
                  <input type="text" value={newMessageText} onChange={e => setNewMessageText(e.target.value)} onKeyPress={e => e.key === 'Enter' && sendMessage()} placeholder="Введите сообщение..." className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-blue-500" />
                  <button onClick={sendMessage} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white font-medium">Отправить</button>
                </div>
              </div>
            </>
          ) : selectedChat === 'notes' && selectedNoteGroup ? (
            <>
              <div className="p-4 border-b border-white/20"><h3 className="text-white font-semibold">{chats.find(c => c.id === 'notes')?.notesGroups?.find(g => g.id === selectedNoteGroup)?.name}</h3></div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chats.find(c => c.id === 'notes')?.notesGroups?.find(g => g.id === selectedNoteGroup)?.notes.map(note => (
                  <div key={note.id} className="bg-white/10 rounded-xl p-3"><p className="text-white text-sm">{note.text}</p><p className="text-xs text-white/40 mt-2">{note.timestamp}</p></div>
                ))}
              </div>
              <div className="p-4 border-t border-white/20">
                <div className="flex gap-3">
                  <textarea value={newNoteText} onChange={e => setNewNoteText(e.target.value)} placeholder="Новая заметка..." className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50" rows={2} />
                  <button onClick={addNote} className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl text-white font-medium">Добавить</button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/50">Выберите чат или создайте группу заметок</div>
          )}
        </div>
      </div>
    </div>
  );
}