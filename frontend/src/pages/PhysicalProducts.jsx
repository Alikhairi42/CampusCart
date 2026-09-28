import React from 'react';
import { ShoppingCart, Shield, Truck, PackageCheck } from 'lucide-react';
import StoreNavbar from '../components/StoreNavbar';
import { useCart } from '../context/CartContext';

export default function PhysicalProducts() {
  const { addToCart } = useCart();
  const products = [
    {
      id: 1,
      title: 'Minimalist Ceramic Vase',
      price: '$45.00',
      description: 'Handcrafted ceramic vase with a matte finish. Perfect for modern living rooms.',
      image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 2,
      title: 'Wireless Noise-Canceling Headphones',
      price: '$299.00',
      description: 'Premium over-ear headphones with 30-hour battery life and immersive sound.',
      image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 3,
      title: 'Organic Cotton T-Shirt',
      price: '$28.00',
      description: 'Super soft, 100% organic cotton basic tee. Ethically made and sustainable.',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 4,
      title: 'Mechanical Keychron Keyboard',
      price: '$110.00',
      description: 'Hot-swappable mechanical keyboard with RGB backlighting and aluminum frame.',
      image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 5,
      title: 'Leather Weekender Duffle Bag',
      price: '$185.00',
      description: 'Genuine full-grain leather travel bag with brass hardware and spacious interior.',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 6,
      title: 'Matte Black French Press',
      price: '$35.00',
      description: 'Double-wall stainless steel coffee maker. Keeps coffee hot for hours.',
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 7,
      title: 'Smart Fitness Watch',
      price: '$199.00',
      description: 'Track your heart rate, sleep, and workouts with built-in GPS and OLED screen.',
      image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 8,
      title: 'Aromatherapy Essential Oil Diffuser',
      price: '$42.00',
      description: 'Ultrasonic diffuser with warm ambient light and auto shut-off function.',
      image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 9,
      title: 'Polarized Vintage Sunglasses',
      price: '$65.00',
      description: 'Classic tortoiseshell frame with UV400 polarized lenses for maximum protection.',
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 10,
      title: 'Cast Iron Dutch Oven',
      price: '$120.00',
      description: 'Enameled cast iron pot perfect for slow-cooking, baking, and roasting.',
      image: 'https://images.unsplash.com/photo-1584286595398-a59f21d313f5?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 11,
      title: 'Portable Bluetooth Speaker',
      price: '$89.00',
      description: 'Waterproof rugged speaker with 360-degree sound and deep bass.',
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 12,
      title: 'Mid-Century Modern Desk Lamp',
      price: '$75.00',
      description: 'Brass finish adjustable desk lamp with wireless charging base.',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 13,
      title: 'Yoga Mat with Alignment Lines',
      price: '$48.00',
      description: 'Non-slip eco-friendly yoga mat with laser-engraved alignment guides.',
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 14,
      title: 'Skincare Travel Set',
      price: '$55.00',
      description: 'TSA-approved set of cleanser, toner, and moisturizer for glowing skin on the go.',
      image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 15,
      title: 'Adjustable Dumbbell Set',
      price: '$150.00',
      description: 'Space-saving dumbbells that adjust from 5 to 50 lbs with a simple dial.',
      image: 'https://images.unsplash.com/photo-1638202993928-7267aad84c31?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 16,
      title: 'Linen Bed Sheets Set',
      price: '$135.00',
      description: 'Breathable, stonewashed French linen sheets for the ultimate night\'s sleep.',
      image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 17,
      title: 'Retro Film Camera',
      price: '$210.00',
      description: 'Refurbished classic 35mm film camera. Perfect for analog photography enthusiasts.',
      image: 'https://images.unsplash.com/photo-1516961642265-531546e84af2?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 18,
      title: 'Stainless Steel Water Bottle',
      price: '$32.00',
      description: 'Insulated bottle keeps drinks cold for 24 hours or hot for 12 hours.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 19,
      title: 'Canvas High-Top Sneakers',
      price: '$65.00',
      description: 'Classic white canvas sneakers with durable rubber soles and cushioned insoles.',
      image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 20,
      title: 'Ergonomic Office Chair',
      price: '$250.00',
      description: 'Breathable mesh back chair with lumbar support and adjustable armrests.',
      image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=800&auto=format&fit=crop',
    }
  ];

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <StoreNavbar type="physical" />
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">
            Shop Top <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Physical Products</span>
          </h1>
          <p className="text-lg text-slate-600">
            Discover carefully curated goods delivered straight to your door. From tech gadgets to home essentials.
          </p>
        </div>

        {/* Products Grid - Made wider and shorter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 hover:border-emerald-200 transition-all duration-300 group flex flex-col">
              
              {/* Top part: Image Container */}
              <div className="w-full h-44 relative overflow-hidden bg-slate-100">
                <img 
                  src={product.image} 
                  alt={product.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>

              {/* Bottom part: Content Container */}
              <div className="p-6 flex flex-col flex-grow">
                
                <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-emerald-600 transition-colors mb-2 line-clamp-1">
                  {product.title}
                </h3>

                <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-6 flex-grow">
                  {product.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                  <span className="text-xl font-black text-slate-900">{product.price}</span>
                  <button 
                    onClick={() => addToCart({ ...product, type: 'physical' })}
                    className="bg-slate-900 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 active:scale-95 text-sm"
                  >
                    <ShoppingCart size={16} />
                    Add to Cart
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-20 flex flex-wrap justify-center gap-8 md:gap-16 border-t border-slate-200 pt-10">
          <div className="flex items-center gap-3 text-slate-600">
            <Shield size={24} className="text-indigo-500" />
            <span className="font-semibold text-sm">Secure Payment</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Truck size={24} className="text-emerald-500" />
            <span className="font-semibold text-sm">Fast Shipping</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <PackageCheck size={24} className="text-amber-500" />
            <span className="font-semibold text-sm">Easy Returns</span>
          </div>
        </div>

      </div>
    </div>
  );
}
