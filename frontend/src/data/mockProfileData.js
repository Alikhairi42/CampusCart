export const mockNotifications = [
  { id: 1, title: 'Order Shipped', desc: 'Your order #ORD-12093 is on its way.', time: '2h ago', unread: true },
  { id: 2, title: 'New Message', desc: 'Sarah sent you a message about Vintage Jacket.', time: '5h ago', unread: true },
  { id: 3, title: 'Sale Successful', desc: 'You sold a Mechanical Keyboard!', time: '1d ago', unread: false },
];

export const orders = [
    {
      id: 'ORD-12093',
      date: '24 Sep 2026',
      status: 'Delivered',
      total: '$299.00',
      items: [
        { name: 'Wireless Noise-Canceling Headphones', price: '$299.00', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=150&auto=format&fit=crop' }
      ]
    },
    {
      id: 'ORD-11842',
      date: '15 Sep 2026',
      status: 'Processing',
      total: '$45.00',
      items: [
        { name: 'Minimalist Ceramic Vase', price: '$45.00', image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?q=80&w=150&auto=format&fit=crop' }
      ]
    }
  ];
  
export const listings = [
    {
      id: 'LST-001',
      title: 'Vintage Leather Jacket',
      price: '$120.00',
      status: 'Active',
      views: 145,
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=150&auto=format&fit=crop'
    },
    {
      id: 'LST-002',
      title: 'Mechanical Keyboard (Custom)',
      price: '$180.00',
      status: 'Sold',
      views: 312,
      image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=150&auto=format&fit=crop'
    }
  ];
