import React, { useState } from 'react';
import { 
  User, MapPin, Mail, Phone, Package, Heart, Star, ShoppingBag, 
  Store, Camera, Edit2, LogOut, Settings, Clock, CheckCircle2
} from 'lucide-react';
import StoreNavbar from '../../components/shared/StoreNavbar';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';
import OrderCard from './OrderCard';
import ListingCard from './ListingCard';
import { orders, listings } from '../../data/mockProfileData';
import { useTranslation } from 'react-i18next';

export default function Profile() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') || 'orders';
  const [activeTab, setActiveTab] = useState(initialTab);
  
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [location.search, activeTab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    navigate(`/profile?tab=${newTab}`, { replace: true });
  };

  const [isEditing, setIsEditing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  
  const { user, updateProfile, logout } = useAuth();
  
  // Initialize edit form unconditionally to obey Hook rules
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || ''
  });
  
  // Update edit form when user changes (e.g., after login)
  React.useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || ''
      });
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      updateProfile({ avatar: event.target.result });
    };
    reader.readAsDataURL(file);
    
    // Clear input safely
    e.target.value = '';
  };

  const handleSave = () => {
    updateProfile(editForm);
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };


  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-8">
      <StoreNavbar />

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} logout={logout} />
      <AddProductModal isOpen={isAddProductOpen} onClose={() => setIsAddProductOpen(false)} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 relative z-10">
        
        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center mb-10 pb-8 border-b border-slate-200">
          
          {/* Avatar */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-slate-200 shadow-sm overflow-hidden bg-white flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-slate-300" />
              )}
            </div>
            
            <input 
              type="file" 
              accept="image/*" 
              id="avatar-upload"
              className="hidden" 
              onChange={handleAvatarChange} 
            />
            
            <label 
              htmlFor="avatar-upload"
              className="absolute bottom-0 right-0 p-2 bg-white text-slate-600 border border-slate-200 rounded-full hover:bg-slate-50 shadow-sm cursor-pointer transition-colors flex items-center justify-center"
            >
              <Camera size={14} />
            </label>
          </div>

          {/* User Info */}
          <div className="flex-grow w-full">
            {isEditing ? (
              <div className="space-y-4 max-w-lg">
                <input 
                  type="text" 
                  value={editForm.name} 
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})} 
                  className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight w-full border-b border-slate-300 focus:border-slate-900 outline-none bg-transparent pb-1"
                  placeholder="Your Name"
                />
                
                <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 focus-within:border-slate-900 transition-colors">
                    <Mail size={14} className="text-slate-400 shrink-0" /> 
                    <input type="email" value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} className="bg-transparent outline-none w-40" placeholder="Email" />
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 focus-within:border-slate-900 transition-colors">
                    <MapPin size={14} className="text-slate-400 shrink-0" /> 
                    <input type="text" value={editForm.location} onChange={(e) => setEditForm({...editForm, location: e.target.value})} className="bg-transparent outline-none w-32" placeholder="Location" />
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 focus-within:border-slate-900 transition-colors">
                    <Phone size={14} className="text-slate-400 shrink-0" /> 
                    <input type="text" value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="bg-transparent outline-none w-32" placeholder="Phone" />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{user.name}</h1>
                
                <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-2">
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} className="text-slate-400" /> {user.email}
                  </span>
                  {user.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-slate-400" /> {user.location}
                    </span>
                  )}
                  {user.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={14} className="text-slate-400" /> {user.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-slate-400" /> Joined {user.joinDate}
                  </span>
                </div>
              </div>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0">
            {isEditing ? (
              <button onClick={handleSave} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm">
                <CheckCircle2 size={16} /> {t('profile.saveChanges')}
              </button>
            ) : (
              <button onClick={() => setIsEditing(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm">
                <Edit2 size={14} /> {t('profile.editProfile')}
              </button>
            )}
            
            <button onClick={() => setIsSettingsOpen(true)} className="flex items-center justify-center p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg transition-colors shadow-sm" title={t('profile.accountSettings')}>
              <Settings size={16} />
            </button>
            
            <button onClick={handleLogout} className="flex items-center justify-center p-2.5 bg-white border border-slate-200 hover:bg-red-50 text-red-500 rounded-lg transition-colors shadow-sm" title={t('profile.logOut')}>
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Sidebar - Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Star size={20} className="text-amber-400" /> {t('profile.accountStats')}
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3 text-slate-600">
                    <ShoppingBag size={18} className="text-indigo-500" /> {t('profile.orders')}
                  </div>
                  <span className="font-bold text-slate-900 text-lg">{user.stats.orders}</span>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Store size={18} className="text-emerald-500" /> {t('profile.listings')}
                  </div>
                  <span className="font-bold text-slate-900 text-lg">{user.stats.listings}</span>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Heart size={18} className="text-pink-500" /> {t('profile.reviews')}
                  </div>
                  <div className="flex items-center gap-1 font-bold text-slate-900 text-lg">
                    {user.stats.rating} <Star size={14} className="fill-amber-400 text-amber-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 p-1 bg-white rounded-2xl shadow-sm border border-slate-100 w-fit">
              <button 
                onClick={() => handleTabChange('orders')}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Package size={16} /> {t('profile.myOrders')}
              </button>
              <button 
                onClick={() => handleTabChange('listings')}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'listings' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Store size={16} /> {t('profile.myListings')}
              </button>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 min-h-[400px]">
              
              {activeTab === 'orders' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-6">
                    <Package className="text-indigo-500" /> {t('profile.recentPurchases')}
                  </h3>
                  
                  {orders.map(order => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              )}

              {activeTab === 'listings' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Store className="text-emerald-500" /> {t('profile.myProducts')}
                    </h3>
                    <button 
                      onClick={() => setIsAddProductOpen(true)}
                      className="text-sm font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition-colors"
                    >
                      + {t('profile.newListing')}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {listings.map(listing => (
                      <ListingCard 
                        key={listing.id} 
                        listing={listing} 
                        onEdit={() => {
                          // The original code used setProductForm here, but in this version of the file it's not defined,
                          // we should just open the modal. For a real app, you'd pass the item to the modal.
                          setIsAddProductOpen(true);
                        }}
                        onDelete={() => {
                          if(window.confirm('Are you sure you want to delete this listing?')) {
                            alert('Listing deleted successfully!');
                          }
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}




            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
