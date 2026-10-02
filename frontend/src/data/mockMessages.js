export const mockConversations = [
  {
    id: 1,
    name: 'Alex Design Studio',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&facepad=2&q=80',
    lastMessage: 'Hey! The UI Kit download link was sent to your email.',
    time: '2m ago',
    unread: 2,
    online: true,
    messages: [
      { id: 1, from: 'them', text: 'Hi! Thanks for purchasing the Premium UI Kit.', time: '10:00 AM' },
      { id: 2, from: 'me', text: 'Great! When will I get the download link?', time: '10:02 AM' },
      { id: 3, from: 'them', text: 'Hey! The UI Kit download link was sent to your email.', time: '10:05 AM' },
    ]
  },
  {
    id: 2,
    name: 'GreenGoods Shop',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&facepad=2&q=80',
    lastMessage: 'Your order has been shipped! Tracking: #TRK928',
    time: '1h ago',
    unread: 1,
    online: false,
    messages: [
      { id: 1, from: 'me', text: 'When will my order ship?', time: '09:00 AM' },
      { id: 2, from: 'them', text: 'Your order has been shipped! Tracking: #TRK928', time: '09:30 AM' },
    ]
  },
  {
    id: 3,
    name: 'TechStudio Courses',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=80&auto=format&fit=crop&facepad=2&q=80',
    lastMessage: 'The new module is now live. Check it out!',
    time: 'Yesterday',
    unread: 0,
    online: true,
    messages: [
      { id: 1, from: 'them', text: 'Welcome to Mastering React 2026!', time: 'Yesterday' },
      { id: 2, from: 'them', text: 'The new module is now live. Check it out!', time: 'Yesterday' },
    ]
  },
  {
    id: 4,
    name: 'Maria Handmade',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&facepad=2&q=80',
    lastMessage: 'Thank you for your kind review! 🙏',
    time: '2 days ago',
    unread: 0,
    online: false,
    messages: [
      { id: 1, from: 'me', text: 'I love the jewelry! Amazing quality.', time: '2 days ago' },
      { id: 2, from: 'them', text: 'Thank you for your kind review! 🙏', time: '2 days ago' },
    ]
  },
];
