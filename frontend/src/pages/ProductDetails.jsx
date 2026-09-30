import React, { useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Check, Shield, Truck, RotateCcw, ChevronRight, Heart } from 'lucide-react';
import StoreNavbar from '../components/StoreNavbar';
import { useCart } from '../context/CartContext';

export default function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [isFavorite, setIsFavorite] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  
  // We get the product from the Link state
  const product = location.state?.product;

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <StoreNavbar />
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Product Not Found</h1>
        <button onClick={() => navigate(-1)} className="text-indigo-600 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-28">
      <StoreNavbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-8"
        >
          <ArrowLeft size={20} /> Back to Products
        </button>

        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Left: Image Gallery */}
            <div className="bg-slate-100 p-8 flex items-center justify-center min-h-[400px] md:min-h-[600px] relative">
              <img 
                src={product.image} 
                alt={product.title} 
                className="w-full h-full object-cover absolute inset-0"
              />
              {product.type === 'digital' && (
                <div className="absolute top-6 left-6 bg-indigo-600 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md">
                  Digital Product
                </div>
              )}
            </div>

            {/* Right: Product Info */}
            <div className="p-8 md:p-12 flex flex-col">
              
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} className={i < Math.floor(product.rating || 5) ? 'fill-current' : 'text-slate-300'} />
                  ))}
                </div>
                <span className="text-base font-bold text-slate-600">{product.rating || 4.8}</span>
                <span className="text-base text-slate-400">({product.reviews || 120} reviews)</span>
              </div>

              {/* Seller Mini Card */}
              <div 
                onClick={() => navigate(`/seller/${product.sellerId || 'sarah-chen'}`)}
                className="inline-flex items-center gap-3 p-1.5 pr-4 rounded-full border border-slate-200 bg-white shadow-sm mb-6 cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all group w-max"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 shrink-0">
                   <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" alt="Seller" className="w-full h-full object-cover" />
                </div>
                <div>
                   <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">Sold by</div>
                   <div className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors leading-none">Sarah Chen</div>
                </div>
                <div className="ml-2 text-slate-400 group-hover:text-indigo-600 transition-colors">
                  <ChevronRight size={18} />
                </div>
              </div>

              <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                {product.title}
              </h1>

              <div className="text-4xl font-black text-indigo-600 mb-8">
                {product.price}
              </div>

              <p className="text-lg text-slate-600 leading-relaxed mb-10">
                {product.description}
                <br/><br/>
                This is a detailed description area for the product. It includes features, specifications, and everything the buyer needs to know before making a purchase.
              </p>



              {/* Action Buttons */}
              <div className="mt-auto space-y-4">
                <div className="flex gap-4">
                  <button 
                    onClick={handleAddToCart}
                    className="flex-grow bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-xl shadow-slate-900/20 active:scale-[0.98]"
                  >
                    <ShoppingCart size={24} />
                    Add to Cart
                  </button>
                  <button 
                    onClick={() => setIsFavorite(!isFavorite)}
                    className={`w-16 shrink-0 flex items-center justify-center rounded-2xl transition-all duration-300 ${isFavorite ? 'bg-red-50 text-red-500 border border-red-200' : 'bg-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-transparent'}`}
                  >
                    <Heart size={24} className={isFavorite ? 'fill-current' : ''} />
                  </button>
                </div>
                <button className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 py-4 rounded-2xl font-bold text-lg transition-all duration-300 active:scale-[0.98]">
                  Buy Now
                </button>
              </div>

              {/* Badges */}
              <div className="grid grid-cols-2 gap-4 mt-10 pt-10 border-t border-slate-100">
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
                    <Check size={20} />
                  </div>
                  <span className="text-sm font-bold">In Stock</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                    <Shield size={20} />
                  </div>
                  <span className="text-sm font-bold">Secure Checkout</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                    <RotateCcw size={20} />
                  </div>
                  <span className="text-sm font-bold">30-Day Returns</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 shrink-0">
                    <Truck size={20} />
                  </div>
                  <span className="text-sm font-bold">Fast Delivery</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-12 bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden p-8 md:p-12 mb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-black text-slate-900 mb-2">Customer Reviews</h2>
              <div className="flex items-center gap-3">
                <div className="flex text-amber-400">
                  <Star size={24} className="fill-current" />
                  <Star size={24} className="fill-current" />
                  <Star size={24} className="fill-current" />
                  <Star size={24} className="fill-current" />
                  <Star size={24} className="fill-current" />
                </div>
                <span className="text-xl font-bold text-slate-900">5.0</span>
                <span className="text-slate-500">Based on 120 reviews</span>
              </div>
            </div>
            <button 
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="bg-slate-900 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-slate-200"
            >
              {showReviewForm ? 'Cancel Review' : 'Write a Review'}
            </button>
          </div>

          {/* Write a Review Form */}
          {showReviewForm && (
            <div className="mb-10 bg-slate-50 border border-slate-100 rounded-2xl p-6 md:p-8 animate-in slide-in-from-top-4 fade-in duration-300">
              <h3 className="text-xl font-black text-slate-900 mb-4">Leave your feedback</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Overall Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      key={star}
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className={`transition-colors ${star <= reviewForm.rating ? 'text-amber-400' : 'text-slate-300 hover:text-amber-200'}`}
                    >
                      <Star size={32} className={star <= reviewForm.rating ? 'fill-current' : ''} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Review Title</label>
                <input 
                  type="text" 
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="Summarize your experience..." 
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400 transition-colors bg-white"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">Your Review</label>
                <textarea 
                  rows="4" 
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="What did you like or dislike? What did you use this product for?" 
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400 transition-colors bg-white resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => {
                    alert('Review submitted successfully!');
                    setShowReviewForm(false);
                    setReviewForm({ rating: 5, title: '', comment: '' });
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md shadow-indigo-500/20"
                >
                  Submit Review
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Michael T.', date: 'October 15, 2026', title: 'Absolutely amazing!', text: 'The quality exceeded my expectations. Delivery was fast and the packaging was premium. Highly recommended!', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' },
              { name: 'Jessica W.', date: 'October 12, 2026', title: 'Worth every penny', text: 'I have been using this for a week now and it is fantastic. The seller was also very responsive to my questions.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop' },
              { name: 'David L.', date: 'September 28, 2026', title: 'Great product, fast shipping', text: 'Exactly as described. I am very happy with my purchase and will definitely buy from this seller again.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop' },
              { name: 'Emma S.', date: 'September 10, 2026', title: 'Perfect gift!', text: 'Bought this as a gift for my husband and he absolutely loves it. The craftsmanship is flawless.', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop' },
            ].map((review, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 p-6 rounded-2xl hover:border-indigo-100 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img src={review.avatar} alt={review.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{review.name}</h4>
                      <p className="text-xs text-slate-400">{review.date}</p>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, idx) => <Star key={idx} size={14} className="fill-current" />)}
                  </div>
                </div>
                <h5 className="font-bold text-slate-900 mb-2">{review.title}</h5>
                <p className="text-sm text-slate-600 leading-relaxed">{review.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button className="text-indigo-600 font-bold hover:underline">Load more reviews</button>
          </div>
        </div>

      </div>
    </div>
  );
}
