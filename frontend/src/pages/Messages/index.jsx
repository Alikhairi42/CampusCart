import React, { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { Send, ArrowLeft } from 'lucide-react';
import { Header } from '../../components';
import { useAuth } from '../../context';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, EmptyState, Badge } from '../../components/ui';

export default function Messages() {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const messagesEndRef = useRef(null);

  const storageKey = user ? `campus_cart_conversations_${user.id}` : null;

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [input, setInput] = useState('');
  const [isMobileChat, setIsMobileChat] = useState(false);

  const activeConv = conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setConversations(saved);
      if (saved.length > 0) setSelectedId(saved[0].id);
    } catch {
      setConversations([]);
    }
  }, [storageKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages?.length]);

  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;

  const updateConversations = (updated) => {
    setConversations(updated);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        /* ignore storage error */
      }
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !activeConv) return;

    const newMsg = {
      id: Date.now().toString(),
      senderId: user.id,
      from: 'me',
      text: input.trim(),
    };

    const updated = conversations.map((c) =>
      c.id === activeConv.id
        ? { ...c, messages: [...(c.messages || []), newMsg], unread: 0 }
        : c
    );

    updateConversations(updated);
    setInput('');
  };

  const handleSelect = (conv) => {
    setSelectedId(conv.id);
    setIsMobileChat(true);
    if (conv.unread > 0) {
      updateConversations(
        conversations.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex-grow flex flex-col">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-grow h-[calc(100vh-140px)] min-h-[500px]">

          {/* Conversations Sidebar */}
          <div className={`w-full md:w-80 md:flex flex-col border-r border-slate-200 bg-white ${isMobileChat ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-3.5 border-b border-slate-200">
              <h1 className="text-base font-bold text-slate-900">{t('messages.title')}</h1>
            </div>

            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 flex flex-col">
              {conversations.length === 0 ? (
                <EmptyState
                  card={false}
                  title={t('messages.noConversations')}
                  description={t('messages.noConversationsDesc')}
                  className="my-auto"
                />
              ) : (
                conversations.map((conv) => {
                  const isSelected = activeConv?.id === conv.id;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelect(conv)}
                      className={`w-full text-left rtl:text-right p-3 flex items-center gap-3 transition-colors ${
                        isSelected ? 'bg-indigo-50 font-semibold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <Avatar
                        size="md"
                        src={conv.avatarUrl || conv.avatar}
                        alt={conv.name}
                        isOnline={conv.isOnline ?? conv.online}
                      />
                      <span className="flex-grow min-w-0 text-xs font-semibold text-slate-900 truncate block">
                        {conv.name}
                      </span>
                      {conv.unread > 0 && (
                        <Badge variant="primarySolid" size="sm" pill>
                          {conv.unread}
                        </Badge>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Panel */}
          {activeConv ? (
            <div className={`flex-grow flex flex-col bg-white ${!isMobileChat ? 'hidden md:flex' : 'flex'}`}>
              {/* Chat Header */}
              <div className="p-3 border-b border-slate-200 flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileChat(false)}
                  className="md:hidden text-slate-600"
                >
                  <ArrowLeft size={18} />
                </Button>

                <Avatar
                  size="sm"
                  src={activeConv.avatarUrl || activeConv.avatar}
                  alt={activeConv.name}
                  isOnline={activeConv.isOnline ?? activeConv.online}
                />

                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">{activeConv.name}</h2>
                  <p className="text-xs text-slate-500">
                    {(activeConv.isOnline ?? activeConv.online) ? t('messages.online') : t('messages.offline')}
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-50/60">
                {!activeConv.messages?.length ? (
                  <EmptyState
                    card={false}
                    title={t('messages.startConversation')}
                    description={t('messages.sayHello')}
                    className="h-full my-auto"
                  />
                ) : (
                  activeConv.messages.map((msg) => {
                    const isMe = msg.from === 'me' || (user && msg.senderId === user.id);
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-br-none'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text || msg.content}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('messages.writeMessagePlaceholder')}
                  className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send size={15} />}
                  className="gap-1.5"
                >
                  <span className="hidden sm:inline">{t('messages.send', 'Send')}</span>
                </Button>
              </form>
            </div>
          ) : (
            <div className="hidden md:flex flex-grow flex-col items-center justify-center bg-white p-6">
              <EmptyState
                card={false}
                title={t('messages.selectConversation')}
                description={t('messages.chooseChat')}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
