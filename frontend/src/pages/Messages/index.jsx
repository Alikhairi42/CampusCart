import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Send, ArrowLeft, MessageSquare } from 'lucide-react';
import { Header } from '../../components';
import { useAuth } from '../../context';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../components/ui';
import { send_msg } from './chat';

function getMessageText(msg, lang) {
  if (lang?.startsWith('ar') && msg.text_ar) return msg.text_ar;
  if (lang?.startsWith('fr') && msg.text_fr) return msg.text_fr;
  return msg.text || msg.content || '';
}

function ConversationItem({ conv, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(conv)}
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

      <div className="flex-grow min-w-0">
        <span className="font-semibold text-slate-900 text-xs truncate block">{conv.name}</span>
      </div>

      {conv.unread > 0 && (
        <span className="shrink-0 px-1.5 py-0.5 bg-indigo-600 text-white text-[10px] font-bold rounded-full">
          {conv.unread}
        </span>
      )}
    </button>
  );
}

function ChatMessageBubble({ msg, lang, currentUserId }) {
  const isMe = msg.from === 'me' || (currentUserId && msg.senderId === currentUserId);
  const text = getMessageText(msg, lang);

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[78%] px-3.5 py-2 rounded-xl text-xs sm:text-sm leading-relaxed ${
          isMe
            ? 'bg-indigo-600 text-white rounded-br-xs rtl:rounded-br-xl rtl:rounded-bl-xs'
            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs rtl:rounded-bl-xl rtl:rounded-br-xs'
        }`}
      >
        <p className="whitespace-pre-wrap">{text}</p>
      </div>
    </div>
  );
}

function EmptyChatView({ t }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-6 my-auto">
      <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 mx-auto mb-2 shadow-xs">
        <MessageSquare size={22} />
      </div>
      <p className="text-xs font-semibold text-slate-700">{t('messages.startConversation')}</p>
      <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs">{t('messages.sayHello')}</p>
    </div>
  );
}

function NoConversationsPlaceholder({ t }) {
  return (
    <div className="p-6 text-center text-slate-400 my-auto">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-2">
        <MessageSquare size={22} />
      </div>
      <p className="text-xs font-semibold text-slate-700">{t('messages.noConversations')}</p>
      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t('messages.noConversationsDesc')}</p>
    </div>
  );
}

function EmptySelectPlaceholder({ t, hasConversations }) {
  return (
    <div className="hidden md:flex flex-grow flex-col items-center justify-center bg-white p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
        <MessageSquare size={30} />
      </div>
      <h3 className="text-base font-bold text-slate-800 mb-1">
        {!hasConversations ? t('messages.noConversations') : t('messages.selectConversation')}
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mb-4 leading-relaxed">
        {!hasConversations ? t('messages.noConversationsDesc') : t('messages.chooseChat')}
      </p>
      {!hasConversations && (
        <Link
          to="/marketplace"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
        >
          {t('header.marketplace', 'Explore Marketplace')}
        </Link>
      )}
    </div>
  );
}

export default function Messages() {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  const location = useLocation();
  const messagesEndRef = useRef(null);

  const userKey = user ? (user.id || user._id || user.email) : null;
  const storageKey = userKey ? `campus_cart_conversations_${userKey}` : null;

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [input, setInput] = useState('');
  const [isMobileChat, setIsMobileChat] = useState(false);

  const selectedConv = conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  useEffect(() => {
    if (!storageKey) {
      setConversations([]);
      setSelectedId(null);
      return;
    }

    try {
      let saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const navState = location.state;

      if (navState?.seller) {
        const partnerId = navState.seller.id || navState.conversationId;
        const convId = navState.conversationId || partnerId || String(Date.now());
        const existingIdx = saved.findIndex(
          (c) => c.id === convId || c.partnerId === partnerId || c.name === navState.seller.name
        );

        if (existingIdx >= 0) {
          setSelectedId(saved[existingIdx].id);
        } else {
          const newConv = {
            id: convId,
            partnerId,
            name: navState.seller.name || 'Seller',
            avatarUrl: navState.seller.avatarUrl || '',
            isOnline: navState.seller.isOnline ?? false,
            messages: navState.initialMessage
              ? [
                  {
                    id: Date.now().toString(),
                    senderId: user?.id,
                    from: 'me',
                    text: navState.initialMessage,
                  },
                ]
              : [],
          };
          saved = [newConv, ...saved];
          localStorage.setItem(storageKey, JSON.stringify(saved));
          setSelectedId(newConv.id);
        }
      } else if (saved.length > 0) {
        setSelectedId((prev) => prev || saved[0].id);
      }
      setConversations(saved);
    } catch {
      setConversations([]);
      setSelectedId(null);
    }
  }, [storageKey, location.state, user?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages?.length]);

  // Wait until auth check finishes before redirecting
  if (loading) return null;

  // Unauthenticated view - redirect to sign in like profile page
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const saveConvs = (updated) => {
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
    if (!input.trim() || !selectedConv) return;

    const newMsg = {
      id: Date.now().toString(),
      senderId: user.id || user._id,
      from: 'me',
      text: input.trim(),
    };

    try {
      send_msg(selectedConv.id, newMsg.text);
    } catch {
      /* ignore socket send error */
    }

    const updated = conversations.map((c) =>
      c.id === selectedConv.id
        ? { ...c, messages: [...(c.messages || []), newMsg], unread: 0 }
        : c
    );

    saveConvs(updated);
    setInput('');
  };

  const selectConv = (conv) => {
    setSelectedId(conv.id);
    setIsMobileChat(true);
    if (conv.unread > 0) {
      saveConvs(conversations.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c)));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex-grow flex flex-col">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-grow h-[calc(100vh-140px)] min-h-[500px]">

          {/* Conversations List */}
          <div className={`w-full md:w-80 md:flex flex-col border-r border-slate-200 rtl:border-r-0 rtl:border-l bg-white ${isMobileChat ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-3.5 border-b border-slate-200">
              <h1 className="text-base font-bold text-slate-900">{t('messages.title')}</h1>
            </div>

            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 flex flex-col">
              {conversations.length === 0 ? (
                <NoConversationsPlaceholder t={t} />
              ) : (
                conversations.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conv={conv}
                    isSelected={selectedConv?.id === conv.id}
                    onSelect={selectConv}
                  />
                ))
              )}
            </div>
          </div>

          {/* Chat Window */}
          {selectedConv ? (
            <div className={`flex-grow flex flex-col bg-white ${!isMobileChat ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-3 border-b border-slate-200 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileChat(false)}
                  className="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <ArrowLeft size={18} className="rtl:rotate-180" />
                </button>
                <Avatar
                  size="sm"
                  src={selectedConv.avatarUrl || selectedConv.avatar}
                  alt={selectedConv.name}
                  isOnline={selectedConv.isOnline ?? selectedConv.online}
                />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">{selectedConv.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    {(selectedConv.isOnline ?? selectedConv.online) ? t('messages.online') : t('messages.offline')}
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-50/60">
                {(!selectedConv.messages || selectedConv.messages.length === 0) ? (
                  <EmptyChatView t={t} />
                ) : (
                  selectedConv.messages.map((msg) => (
                    <ChatMessageBubble
                      key={msg.id}
                      msg={msg}
                      lang={i18n.language}
                      currentUserId={user?.id || user?._id}
                    />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('messages.writeMessagePlaceholder')}
                  className="flex-grow bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send size={15} className="rtl:-scale-x-100" />
                  <span className="hidden sm:inline">{t('messages.send', 'Send')}</span>
                </button>
              </form>
            </div>
          ) : (
            <EmptySelectPlaceholder t={t} hasConversations={conversations.length > 0} />
          )}
        </div>
      </main>
    </div>
  );
}
