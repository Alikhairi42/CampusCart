import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Send, ArrowLeft, MessageSquare } from 'lucide-react';
import { Header } from '../../components';
import { useAuth } from '../../context';
import { useTranslation } from 'react-i18next';
// import { send } from "./chat"; // yassin add this about chat 
function getMessageText(msg, lang) {
  if (lang?.startsWith('ar') && msg.text_ar) return msg.text_ar;
  if (lang?.startsWith('fr') && msg.text_fr) return msg.text_fr;
  return msg.text;
}

function ConversationItem({ conv, isSelected, onSelect }) {
  const avatarUrl = conv.avatarUrl || conv.avatar;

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
        src={avatarUrl}
        alt={conv.name}
        isOnline={conv.online}
      />

      <div className="flex-grow min-w-0">
        <span className="font-semibold text-slate-900 text-xs truncate block">{conv.name}</span>
      </div>

      {conv.unread > 0 && (
        <Badge variant="primarySolid" size="sm" pill>
          {conv.unread}
        </Badge>
      )}
    </button>
  );
}

function ChatMessageBubble({ msg, lang }) {
  const isMe = msg.from === 'me';
  const text = getMessageText(msg, lang);

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[78%] px-3.5 py-2 rounded-xl text-xs sm:text-sm leading-relaxed ${
          isMe
            ? 'bg-indigo-600 text-white rounded-br-xs'
            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
        }`}
      >
        <p className="whitespace-pre-wrap">{text}</p>
      </div>
    </div>
  );
}

export default function Messages() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const userKey = user ? (user.id || user._id || user.email) : null;
  const storageKey = userKey ? `campus_cart_conversations_${userKey}` : null;

  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [input, setInput] = useState('');
  const [isMobileChat, setIsMobileChat] = useState(false);

  useEffect(() => {
    if (!storageKey) {
      setConversations([]);
      setSelectedConv(null);
      return;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setConversations(parsed);
      setSelectedConv(parsed[0] || null);
    } catch {
      setConversations([]);
      setSelectedConv(null);
    }
  }, [storageKey]);

  const saveConvs = (updated) => {
    setConversations(updated);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore storage error
    }
  };

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedConv) return;

    const newMsg = {
      id: Date.now(),
      from: 'me',
      text: input.trim(),
    };
    // send(newMsg.text); // yassin add this about call send function about send event and messarge content 
    const updated = conversations.map((c) =>
      c.id === selectedConv.id
        ? { ...c, messages: [...(c.messages || []), newMsg], unread: 0 }
        : c
    );

    saveConvs(updated);
    setSelectedConv((prev) => ({ ...prev, messages: [...(prev.messages || []), newMsg] }));
    setInput('');

  };

  const selectConv = (conv) => {
    setSelectedConv({ ...conv, unread: 0 });
    saveConvs(conversations.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c)));
    setIsMobileChat(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex-grow flex flex-col">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-grow h-[calc(100vh-140px)] min-h-[500px]">

          {/* Conversations List */}
          <div className={`w-full md:w-80 md:flex flex-col border-r border-slate-200 bg-white ${isMobileChat ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-3.5 border-b border-slate-200">
              <h1 className="text-base font-bold text-slate-900">{t('messages.title')}</h1>
            </div>

            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 flex flex-col">
              {conversations.length === 0 ? (
                <EmptyState
                  card={false}
                  className="my-auto"
                />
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
                  src={selectedConv.avatarUrl || selectedConv.avatar}
                  alt={selectedConv.name}
                  isOnline={selectedConv.online}
                />

                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">{selectedConv.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    {selectedConv.online ? t('messages.online') : t('messages.offline')}
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-50/60">
                {(!selectedConv.messages || selectedConv.messages.length === 0) ? (
                  <EmptyState
                    card={false}
                    size="sm"
                    icon={MessageSquare}
                    title={t('messages.startConversation')}
                    description={t('messages.sayHello')}
                    className="h-full my-auto"
                  />
                ) : (
                  selectedConv.messages.map((msg) => (
                    <ChatMessageBubble
                      key={msg.id}
                      msg={msg}
                      lang={i18n.language}
                    />
                  ))
                )}
              </div>

              {/* Input Bar */}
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
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
