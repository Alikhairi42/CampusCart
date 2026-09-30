import React, { useState, useRef } from 'react';
import { 
  Send, Search, ChevronRight, Circle, CheckCheck, Check,
  Phone, Video, MoreVertical, ArrowLeft, Paperclip, Smile, FolderGit2
} from 'lucide-react';
import StoreNavbar from '../components/StoreNavbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

import { mockConversations } from '../data/mockMessages';

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedConv, setSelectedConv] = useState(mockConversations[0]);
  const [input, setInput] = useState('');
  const [conversations, setConversations] = useState(mockConversations);
  const [search, setSearch] = useState('');
  const [isMobileChat, setIsMobileChat] = useState(false);
  
  const [showEmojis, setShowEmojis] = useState(false);
  const [showAttach, setShowAttach] = useState(false);

  const mediaInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const repoInputRef = useRef(null);

  const emojis = ['😀','😂','🥰','😎','🥺','😭','😡','👍','🙏','❤️','✨','🔥'];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <StoreNavbar />
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send size={32} className="text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Sign in to view Messages</h1>
          <p className="text-slate-500">You need to be logged in to access your inbox.</p>
        </div>
      </div>
    );
  }

  const filteredConvs = conversations.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), from: 'me', text: input.trim(), time: 'Just now' };
    setConversations(prev => prev.map(c =>
      c.id === selectedConv.id
        ? { ...c, messages: [...c.messages, newMsg], lastMessage: input.trim(), time: 'Just now', unread: 0 }
        : c
    ));
    setSelectedConv(prev => ({ ...prev, messages: [...prev.messages, newMsg] }));
    setInput('');
  };

  const selectConv = (conv) => {
    setSelectedConv({ ...conv, unread: 0 });
    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread: 0 } : c));
    setIsMobileChat(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans pt-20">
      <StoreNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden flex h-[calc(100vh-120px)] min-h-[600px]">

          {/* Sidebar - Conversations List */}
          <div className={`w-full md:w-96 md:flex flex-col border-r border-slate-100 bg-slate-50/50 ${isMobileChat ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-2xl font-black text-slate-900 mb-4">Messages</h2>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-colors"
                />
              </div>
            </div>

            <div className="flex-grow overflow-y-auto">
              {filteredConvs.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => selectConv(conv)}
                  className={`w-full text-left p-4 flex gap-4 items-start hover:bg-white transition-colors border-b border-slate-100/80 ${selectedConv?.id === conv.id ? 'bg-white shadow-sm' : ''}`}
                >
                  <div className="relative shrink-0">
                    <img src={conv.avatar} alt={conv.name} className="w-12 h-12 rounded-full object-cover" />
                    {conv.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-slate-900 text-sm truncate">{conv.name}</span>
                      <span className="text-xs text-slate-400 shrink-0 ml-2">{conv.time}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{conv.lastMessage}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="shrink-0 w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          {selectedConv ? (
            <div className={`flex-grow flex flex-col ${!isMobileChat ? 'hidden md:flex' : 'flex'}`}>
              {/* Chat Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-4">
                  <button onClick={() => setIsMobileChat(false)} className="md:hidden p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <ArrowLeft size={20} />
                  </button>
                  <div className="relative">
                    <img src={selectedConv.avatar} alt={selectedConv.name} className="w-11 h-11 rounded-full object-cover" />
                    {selectedConv.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{selectedConv.name}</h3>
                    <p className="text-xs text-slate-400">{selectedConv.online ? '🟢 Online' : '⚪ Offline'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors">
                    <Phone size={20} />
                  </button>
                  <button className="p-2 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors">
                    <Video size={20} />
                  </button>
                  <button className="p-2 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors">
                    <MoreVertical size={20} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-slate-50">
                {selectedConv.messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                    {msg.from === 'them' && (
                      <img src={selectedConv.avatar} alt="" className="w-8 h-8 rounded-full object-cover mr-3 self-end flex-shrink-0" />
                    )}
                    <div className={`max-w-[70%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.from === 'me'
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 shadow-sm border border-slate-100 rounded-bl-sm'
                    }`}>
                      <p>{msg.text}</p>
                      <p className={`text-[10px] mt-1 text-right ${msg.from === 'me' ? 'text-indigo-200' : 'text-slate-400'}`}>{msg.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSend} className="p-4 border-t border-slate-100 bg-white flex items-center gap-3 relative">
                
                {/* Attachments Popover */}
                {showAttach && (
                  <div className="absolute bottom-16 left-4 bg-white border border-slate-200 shadow-xl rounded-2xl p-2 w-52 z-10 flex flex-col gap-1">
                    <button type="button" onClick={() => { setShowAttach(false); mediaInputRef.current?.click(); }} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-700 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600"><Video size={16} /></div> Photo / Video
                    </button>
                    <button type="button" onClick={() => { setShowAttach(false); fileInputRef.current?.click(); }} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-700 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600"><Paperclip size={16} /></div> Document
                    </button>
                    <button type="button" onClick={() => { setShowAttach(false); repoInputRef.current?.click(); }} className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-700 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600"><FolderGit2 size={16} /></div> Repository (Zip)
                    </button>
                  </div>
                )}
                
                {/* Hidden File Inputs */}
                <input type="file" ref={mediaInputRef} accept="image/*,video/*" className="hidden" onChange={(e) => console.log(e.target.files)} />
                <input type="file" ref={fileInputRef} accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={(e) => console.log(e.target.files)} />
                <input type="file" ref={repoInputRef} accept=".zip,.tar,.gz,.rar" className="hidden" onChange={(e) => console.log(e.target.files)} />

                <button 
                  type="button" 
                  onClick={() => { setShowAttach(!showAttach); setShowEmojis(false); }}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <Paperclip size={20} />
                </button>
                
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-grow bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-indigo-400 transition-colors"
                />

                {/* Emojis Popover */}
                {showEmojis && (
                  <div className="absolute bottom-16 right-20 bg-white border border-slate-200 shadow-xl rounded-2xl p-3 w-64 z-10">
                    <div className="grid grid-cols-4 gap-2">
                      {emojis.map(e => (
                        <button 
                          key={e} 
                          type="button" 
                          onClick={() => { setInput(prev => prev + e); setShowEmojis(false); }}
                          className="text-2xl hover:bg-slate-100 p-2 rounded-xl transition-colors"
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  type="button" 
                  onClick={() => { setShowEmojis(!showEmojis); setShowAttach(false); }}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <Smile size={20} />
                </button>
                
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl transition-colors"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          ) : (
            <div className="hidden md:flex flex-grow items-center justify-center text-center">
              <div>
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send size={32} className="text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-700">Select a conversation</h3>
                <p className="text-slate-400 mt-2">Choose a chat from the left to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
