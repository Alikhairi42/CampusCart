import React from 'react';
import { ShoppingCart, Star, Shield, Download } from 'lucide-react';
import StoreNavbar from '../components/StoreNavbar';
import { useCart } from '../context/CartContext';

export default function DigitalProducts() {
  const { addToCart } = useCart();
  const products = [
    {
      id: 1,
      title: 'Premium UI Design Kit',
      price: '$49.00',
      description: '500+ UI components & 20 screens for Figma to accelerate your design workflow.',
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 124
    },
    {
      id: 2,
      title: 'Mastering React 2026',
      price: '$79.00',
      description: 'The ultimate 40-hour video course to master modern React and Next.js.',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=800&auto=format&fit=crop',
      rating: 4.9,
      reviews: 312
    },
    {
      id: 3,
      title: 'Cinematic LUTs Pack',
      price: '$29.00',
      description: '50 professional color grading LUTs compatible with Premiere Pro & Resolve.',
      image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=800&auto=format&fit=crop',
      rating: 4.7,
      reviews: 89
    },
    {
      id: 4,
      title: 'Dark Mode Admin Template',
      price: '$39.00',
      description: 'A sleek, modern dashboard template built with React and Tailwind CSS.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
      rating: 4.6,
      reviews: 56
    },
    {
      id: 5,
      title: 'Minimalist Font Bundle',
      price: '$25.00',
      description: 'A curated collection of 15 premium minimalist fonts for elegant branding.',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 210
    },
    {
      id: 6,
      title: 'Procreate Brushes Collection',
      price: '$19.00',
      description: 'Over 100 high-quality custom brushes for digital artists using Procreate.',
      image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop',
      rating: 4.9,
      reviews: 432
    },
    {
      id: 7,
      title: 'E-commerce React Native App',
      price: '$89.00',
      description: 'A fully functional cross-platform mobile app template for e-commerce stores.',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=800&auto=format&fit=crop',
      rating: 4.7,
      reviews: 65
    },
    {
      id: 8,
      title: 'Notion Life Planner Template',
      price: '$15.00',
      description: 'Organize your goals, finances, and habits with this all-in-one Notion dashboard.',
      image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=800&auto=format&fit=crop',
      rating: 4.9,
      reviews: 890
    },
    {
      id: 9,
      title: '3D Abstract Backgrounds Pack',
      price: '$22.00',
      description: '50 high-resolution 3D rendered abstract backgrounds for web and print.',
      image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop',
      rating: 4.6,
      reviews: 44
    },
    {
      id: 10,
      title: 'Advanced Node.js Masterclass',
      price: '$99.00',
      description: 'Deep dive into Node.js architecture, performance scaling, and microservices.',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 178
    },
    {
      id: 11,
      title: 'Social Media Carousel Templates',
      price: '$18.00',
      description: 'Boost engagement with 30 customizable Instagram carousel templates for Canva.',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop',
      rating: 4.7,
      reviews: 320
    },
    {
      id: 12,
      title: 'SaaS Landing Page HTML',
      price: '$35.00',
      description: 'High-converting HTML5/Tailwind landing page template for SaaS startups.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop',
      rating: 4.5,
      reviews: 82
    },
    {
      id: 13,
      title: 'Vintage Film Lightroom Presets',
      price: '$24.00',
      description: 'Give your photos an authentic vintage film look with these 20 Lightroom presets.',
      image: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 145
    },
    {
      id: 14,
      title: 'Modern Logo Mockups Kit',
      price: '$30.00',
      description: 'Showcase your branding projects with these photorealistic PSD mockups.',
      image: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=800&auto=format&fit=crop',
      rating: 4.7,
      reviews: 93
    },
    {
      id: 15,
      title: 'Figma Auto Layout Handbook',
      price: '$20.00',
      description: 'A comprehensive e-book guide to mastering Figma Auto Layout with examples.',
      image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800&auto=format&fit=crop',
      rating: 4.9,
      reviews: 512
    },
    {
      id: 16,
      title: 'Tailwind Component Library',
      price: '$69.00',
      description: 'Over 300 copy-paste Tailwind CSS components for rapid web development.',
      image: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 267
    },
    {
      id: 17,
      title: 'Ambient Soundscapes Vol. 1',
      price: '$15.00',
      description: 'Royalty-free ambient background music tracks for video editing and podcasts.',
      image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop',
      rating: 4.6,
      reviews: 38
    },
    {
      id: 18,
      title: 'SEO Optimization Blueprint',
      price: '$29.00',
      description: 'Step-by-step e-book on scaling your website traffic organically in 2026.',
      image: 'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?q=80&w=800&auto=format&fit=crop',
      rating: 4.7,
      reviews: 188
    },
    {
      id: 19,
      title: 'Vector Icons Megapack',
      price: '$45.00',
      description: 'Massive bundle of 5,000+ scalable vector icons for apps and web design.',
      image: 'https://images.unsplash.com/photo-1614332287897-cdc485fa562d?q=80&w=800&auto=format&fit=crop',
      rating: 4.9,
      reviews: 345
    },
    {
      id: 20,
      title: 'Ultimate Python Crash Course',
      price: '$59.00',
      description: 'From zero to hero: Learn Python automation, data science, and web dev.',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
      rating: 4.8,
      reviews: 421
    }
  ];

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <StoreNavbar type="digital" />
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">
            Discover Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Digital Products</span>
          </h1>
          <p className="text-lg text-slate-600">
            Instant access to top-tier software, templates, courses, and digital assets. Upgrade your workflow today.
          </p>
        </div>

        {/* Products Grid - Made wider and shorter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-200 transition-all duration-300 group flex flex-col">
              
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
                
                <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors mb-2 line-clamp-1">
                  {product.title}
                </h3>

                <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-6 flex-grow">
                  {product.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                  <span className="text-xl font-black text-slate-900">{product.price}</span>
                  <button 
                    onClick={() => addToCart({ ...product, type: 'digital' })}
                    className="bg-slate-900 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 active:scale-95 text-sm"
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
            <Shield size={24} className="text-emerald-500" />
            <span className="font-semibold text-sm">Secure Payment</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Download size={24} className="text-blue-500" />
            <span className="font-semibold text-sm">Instant Delivery</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Star size={24} className="text-amber-500" />
            <span className="font-semibold text-sm">Quality Guaranteed</span>
          </div>
        </div>

      </div>
    </div>
  );
}
