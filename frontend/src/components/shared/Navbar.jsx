import { 
  Store, User, Menu, ChevronDown, MonitorSmartphone, Package,
  Bell, Search, Globe
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { mockNotifications } from '../../data/mockProfileData';
import AuthModal from './AuthModal';
import { allCategories as categories } from '../../data/categoriesData';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'signin' });
  const { user, totalUsers } = useAuth();
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language.startsWith('fr') ? 'en' : 'fr');
  };

  const notifications = mockNotifications;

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

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 flex items-center justify-between px-4 lg:px-40 border-b ${isScrolled ? 'bg-white border-slate-200 shadow-sm py-2 sm:py-4' : 'bg-transparent border-white/30 pt-4 sm:pt-10 pb-2 sm:pb-4'}`}>
      <div className="flex items-center gap-4 xl:gap-16">
        <a href="/" className={`flex items-center gap-1 sm:gap-2 font-black text-lg sm:text-2xl transition-colors duration-300 ${isScrolled ? 'text-slate-900' : 'text-white'}`}>
          <Store className={`${isScrolled ? 'text-indigo-600' : 'text-white'} w-6 h-6 sm:w-7 sm:h-7`} /> Compus_Cart
        </a>
        
        {/* Global Search Bar */}
        <div className="hidden lg:flex items-center relative w-64 xl:w-80">
          <div className={`absolute left-4 ${isScrolled ? 'text-slate-400' : 'text-white/70'}`}>
            <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder={t('navbar.searchPlaceholder')} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-11 pr-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 outline-none
              ${isScrolled 
                ? 'bg-slate-100/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:shadow-md border border-slate-200/50' 
                : 'bg-white/10 text-white placeholder-white/70 focus:bg-white/20 border border-white/20 backdrop-blur-md'
              }`}
          />
        </div>

        <div className={`hidden md:flex items-center gap-8 xl:gap-12 text-base font-bold transition-colors duration-300 ${isScrolled ? 'text-slate-600' : 'text-blue-100'}`}>
            
            {/* Sellers Dropdown (Mega Menu) */}
            <div className="relative group cursor-pointer">
              <div className={`flex items-center gap-1 transition-colors ${isScrolled ? 'hover:text-indigo-600' : 'hover:text-white'}`}>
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
              <div className={`flex items-center gap-1 transition-colors ${isScrolled ? 'hover:text-indigo-600' : 'hover:text-white'}`}>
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

          <Link to="/contact-us" className={`transition-colors ${isScrolled ? 'hover:text-indigo-600' : 'hover:text-white'}`}>{t('navbar.contactUs')}</Link>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        
        {/* Language Switcher */}
        <button
          onClick={toggleLanguage}
          className={`flex items-center gap-1 p-2 rounded-full font-bold text-sm transition-colors ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
        >
          <Globe size={20} />
          <span className="hidden sm:inline">{i18n.language.startsWith('fr') ? 'FR' : 'EN'}</span>
        </button>

        {/* Notifications */}
        {user && (
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className={`relative p-2.5 rounded-full transition-colors ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
            >
              <Bell size={20} />
              {/* Unread Badge */}
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
            </button>

            {/* Notifications Dropdown */}
            <div className={`absolute top-full right-0 mt-3 z-50 w-80 transition-all duration-300 transform origin-top-right ${isNotifOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
              <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-bold text-slate-900">{t('navbar.notifications')}</h3>
                  <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700">{t('navbar.markAllRead')}</button>
                </div>
                <div className="max-h-[350px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                  {notifications.map((notif) => (
                    <div key={notif.id} className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer ${notif.unread ? 'bg-indigo-50/30' : ''}`}>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={`text-sm ${notif.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>{notif.title}</h4>
                        <span className="text-[10px] font-medium text-slate-400">{notif.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">{notif.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-slate-50 border-t border-slate-100">
                  <button className="w-full py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors">{t('navbar.viewAllNotifications')}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Menu */}
        <div className="relative" ref={menuRef}>
          <div className={`flex items-center gap-1 border rounded-full p-1 transition-all duration-300 ${isScrolled ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/10 border-white/20 backdrop-blur-md'}`}>
            {user ? (
              <Link to="/profile" className={`w-9 h-9 ml-1 rounded-full overflow-hidden flex items-center justify-center transition-colors ${isScrolled ? 'text-slate-600 bg-slate-50 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}>
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={20} />
                )}
              </Link>
            ) : (
              <button 
                onClick={() => setAuthModal({ isOpen: true, mode: 'signin' })} 
                className={`p-2 ml-1 rounded-full flex items-center justify-center transition-colors ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
              >
                <User size={20} />
              </button>
            )}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 rounded-full transition-colors ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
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
