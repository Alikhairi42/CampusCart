import { 
  Store, User, Menu, ShoppingCart, ChevronDown, MonitorSmartphone, Package,
  Search, Bell
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { allCategories, digitalCategories, physicalCategories } from '../../data/categoriesData';
import AuthModal from './AuthModal';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function StoreNavbar({ type = "all" }) {
  const { t, i18n } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'signin' });
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { user, totalUsers } = useAuth();
  const { cartItems } = useCart();
  const menuRef = useRef(null);
  const notifRef = useRef(null);
  
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = type === "digital" ? digitalCategories : type === "physical" ? physicalCategories : allCategories;

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language.startsWith('fr') ? 'en' : 'fr');
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 flex items-center justify-between px-4 lg:px-40 border-b bg-white border-slate-200 ${isScrolled ? 'shadow-md py-2 sm:py-3' : 'shadow-sm py-3 sm:py-4'}`}>
      <div className="flex items-center gap-4 lg:gap-16">
        <Link to="/" className="flex items-center gap-1 sm:gap-2 font-black text-lg sm:text-2xl text-slate-900 transition-colors duration-300">
          <Store className="text-indigo-600 w-6 h-6 sm:w-7 sm:h-7" /> Compus_Cart
        </Link>
        <div className="hidden md:flex items-center gap-16 text-base font-bold text-slate-600">
            
            {/* Sellers Dropdown (Mega Menu) */}
            <div className="relative group cursor-pointer">
              <div className="flex items-center gap-1 transition-colors hover:text-indigo-600">
                {t('navbar.sellers')} <ChevronDown size={16} className="transition-transform duration-300 group-hover:rotate-180" />
              </div>
              
              {/* Mega Menu Dropdown */}
              <div className="absolute top-full -left-24 pt-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50 w-[650px]">
                <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-6 flex gap-6">
                  
                  {/* Left Big Card (Digital) */}
                  <Link to="/sellers/digital" className="flex-1 bg-slate-50 hover:bg-slate-900 border border-slate-100 hover:border-slate-800 hover:shadow-2xl rounded-3xl p-6 transition-all duration-300 group/item">
                    <div className="w-14 h-14 bg-indigo-100 group-hover/item:bg-indigo-500 text-indigo-600 group-hover/item:text-white rounded-2xl flex items-center justify-center mb-5 group-hover/item:scale-110 transition-all duration-300">
                      <MonitorSmartphone size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 group-hover/item:text-white mb-2 transition-colors duration-300">{t('navbar.digitalProducts')}</h3>
                    <p className="text-sm text-slate-500 group-hover/item:text-slate-300 font-normal leading-relaxed transition-colors duration-300">
                      {t('navbar.digitalDesc')}
                    </p>
                  </Link>

                  {/* Right Big Card (Physical) */}
                  <Link to="/sellers/physical" className="flex-1 bg-slate-50 hover:bg-slate-900 border border-slate-100 hover:border-slate-800 hover:shadow-2xl rounded-3xl p-6 transition-all duration-300 group/item">
                    <div className="w-14 h-14 bg-emerald-100 group-hover/item:bg-emerald-500 text-emerald-600 group-hover/item:text-white rounded-2xl flex items-center justify-center mb-5 group-hover/item:scale-110 transition-all duration-300">
                      <Package size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 group-hover/item:text-white mb-2 transition-colors duration-300">{t('navbar.physicalProducts')}</h3>
                    <p className="text-sm text-slate-500 group-hover/item:text-slate-300 font-normal leading-relaxed transition-colors duration-300">
                      {t('navbar.physicalDesc')}
                    </p>
                  </Link>

                </div>
              </div>
            </div>

            {/* Categories Dropdown */}
            <div className="relative group cursor-pointer">
              <div className="flex items-center gap-1 transition-colors hover:text-indigo-600">
                {t('navbar.categories')} <ChevronDown size={16} className="transition-transform duration-300 group-hover:rotate-180" />
              </div>
              
              {/* Long List Dropdown Menu */}
              <div className="absolute top-full -left-6 pt-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50 w-72">
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-3 flex flex-col gap-1 max-h-[400px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                  {categories.map((cat) => (
                    <Link key={cat.name} to={`/category/${cat.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`} className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl transition-colors text-sm font-semibold group/cat">
                      <cat.icon size={18} className="text-slate-400 group-hover/cat:text-indigo-500 transition-colors" />
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {user && (
              <>
                <Link to="/profile" className="transition-colors hover:text-indigo-600">{t('navbar.myListings')}</Link>
                <Link to="/messages" className="transition-colors hover:text-indigo-600">{t('navbar.messages')}</Link>
              </>
            )}
          </div>
      </div>
      
      {/* Search Bar */}
      <div className="hidden lg:flex items-center relative flex-1 max-w-sm xl:max-w-md mx-8 group">
        <input 
          type="text" 
          placeholder={t('navbar.searchProductsPlaceholder')}
          className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-medium rounded-2xl px-5 py-2.5 pl-11 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all shadow-sm focus:shadow-md"
        />
        <Search size={18} className="absolute left-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
      </div>

      <div className="flex items-center gap-2 sm:gap-4 xl:gap-4">
        
        {/* Language Switcher */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1 p-2 rounded-full font-bold text-sm text-slate-600 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
        >
          <Globe size={24} />
          <span className="hidden lg:inline">{i18n.language.startsWith('fr') ? 'FR' : 'EN'}</span>
        </button>

        {/* Notifications */}
        {user && (
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)} 
              className="relative flex items-center justify-center p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors" 
              title="Notifications"
            >
              <Bell size={24} />
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1 border-2 border-white">
                3
              </span>
            </button>
            
            {/* Notifications Dropdown */}
            <div className={`absolute top-full right-0 mt-3 z-50 w-80 transition-all duration-300 transform origin-top-right ${isNotifOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
              <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-black text-slate-900">{t('navbar.notifications')}</h3>
                  <span className="text-xs font-bold text-indigo-600 cursor-pointer hover:underline">{t('navbar.markAllRead')}</span>
                </div>
                <div className="max-h-[350px] overflow-y-auto">
                  <div className="px-6 py-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer opacity-100">
                    <p className="text-sm text-slate-900"><span className="font-bold">Alex Design Studio</span> sent you a message.</p>
                    <p className="text-xs text-indigo-500 font-bold mt-1">2 minutes ago</p>
                  </div>
                  <div className="px-6 py-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer opacity-100">
                    <p className="text-sm text-slate-900">Cha-ching! 💸 <span className="font-bold">John Doe</span> bought your &quot;Vintage Leather Jacket&quot;.</p>
                    <p className="text-xs text-emerald-500 font-bold mt-1">1 hour ago</p>
                  </div>
                  <div className="px-6 py-4 hover:bg-slate-50/50 transition-colors cursor-pointer opacity-75">
                    <p className="text-sm text-slate-600">Your order <span className="font-bold">#ORD-12093</span> has been delivered.</p>
                    <p className="text-xs text-slate-400 font-bold mt-1">Yesterday</p>
                  </div>
                </div>
                <div className="px-6 py-3 border-t border-slate-100 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <span className="text-sm font-bold text-slate-900">{t('navbar.viewAllNotifications')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cart */}
        <Link to="/cart" className="relative flex items-center justify-center p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors" title="Cart">
          <ShoppingCart size={24} />
          {cartItemCount > 0 && (
            <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1">
              {cartItemCount}
            </span>
          )}
        </Link>
        <div className="relative" ref={menuRef}>
          <div className="flex items-center gap-1 border border-slate-200 bg-slate-50 shadow-sm rounded-full p-1 transition-all duration-300">
            {user ? (
              <Link to="/profile" className="w-9 h-9 ml-1 rounded-full overflow-hidden bg-white text-slate-600 hover:shadow-sm transition-all flex items-center justify-center">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={20} />
                )}
              </Link>
            ) : (
              <button 
                onClick={() => setAuthModal({ isOpen: true, mode: 'signin' })} 
                className="p-2 ml-1 rounded-full flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm transition-all"
              >
                <User size={20} />
              </button>
            )}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full text-slate-600 hover:bg-white hover:shadow-sm transition-all"
            >
              <Menu size={20} />
            </button>
          </div>

          {/* Menu Dropdown */}
          <div className={`absolute top-full right-0 mt-3 z-50 w-52 transition-all duration-300 transform origin-top-right ${isMenuOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-2 flex flex-col gap-1">
              
              <div className="px-4 py-2.5 mb-1 bg-indigo-50/50 rounded-xl flex justify-between items-center border border-indigo-100/50">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{t('navbar.users')}</span>
                <span className="text-xs font-black text-indigo-600 bg-white shadow-sm px-2 py-0.5 rounded-full">{totalUsers}</span>
              </div>

              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.myProfile')}</Link>
                  <Link to="/orders" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.myOrders')}</Link>
                  <div className="h-px bg-slate-100 my-1 mx-2"></div>
                  <Link to="/contact-us" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.contactUs')}</Link>
                </>
              ) : (
                <>
                  <button onClick={() => { setAuthModal({ isOpen: true, mode: 'signin' }); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.signIn')}</button>
                  <button onClick={() => { setAuthModal({ isOpen: true, mode: 'signup' }); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.signUp')}</button>
                  <div className="h-px bg-slate-100 my-1 mx-2"></div>
                  <Link to="/contact-us" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">{t('navbar.contactUs')}</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AuthModal 
        isOpen={authModal.isOpen} 
        onClose={() => setAuthModal({ ...authModal, isOpen: false })} 
        initialMode={authModal.mode} 
      />
    </nav>
  );
}
