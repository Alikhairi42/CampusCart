import { 
  Store, User, Menu, ShoppingCart, ChevronDown, MonitorSmartphone, Package,
  Smartphone, Shirt, Home, Sparkles, Dumbbell, Gamepad2, BookOpen, Car, PawPrint, HeartPulse, Briefcase, Download,
  Code, Palette, Video, Music, PenTool
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import AuthModal from './AuthModal';

export default function StoreNavbar({ type = "all" }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'signin' });
  const { cartItems } = useCart();
  const menuRef = useRef(null);
  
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
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allCategories = [
    { name: 'Electronics & Gadgets', icon: Smartphone },
    { name: 'Fashion & Clothing', icon: Shirt },
    { name: 'Home & Kitchen', icon: Home },
    { name: 'Beauty & Personal Care', icon: Sparkles },
    { name: 'Sports & Outdoors', icon: Dumbbell },
    { name: 'Toys & Games', icon: Gamepad2 },
    { name: 'Books & Media', icon: BookOpen },
    { name: 'Automotive Parts', icon: Car },
    { name: 'Pet Supplies', icon: PawPrint },
    { name: 'Health & Wellness', icon: HeartPulse },
    { name: 'Office & School', icon: Briefcase },
    { name: 'Digital Goods', icon: Download }
  ];

  const digitalCategories = [
    { name: 'Software & Code', icon: Code },
    { name: 'Video Courses', icon: Video },
    { name: 'UI Kits & Templates', icon: Palette },
    { name: 'E-books & Guides', icon: BookOpen },
    { name: 'Graphics & Art', icon: PenTool },
    { name: 'Audio & Music', icon: Music },
    { name: 'Plugins & Extensions', icon: Download },
    { name: '3D Assets', icon: MonitorSmartphone },
  ];

  const physicalCategories = [
    { name: 'Electronics', icon: Smartphone },
    { name: 'Clothing', icon: Shirt },
    { name: 'Home Appliances', icon: Home },
    { name: 'Sports Equipment', icon: Dumbbell },
  ];

  const categories = type === "digital" ? digitalCategories : type === "physical" ? physicalCategories : allCategories;

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 flex items-center justify-between px-6 sm:px-40 border-b bg-white border-slate-200 ${isScrolled ? 'shadow-md py-3' : 'shadow-sm py-4'}`}>
      <div className="flex items-center gap-16">
        <Link to="/" className="flex items-center gap-2 font-black text-2xl text-slate-900 transition-colors duration-300">
          <Store className="text-indigo-600" size={28} /> Cheep_Cheep
        </Link>
        
        <div className="hidden md:flex items-center gap-16 text-base font-bold text-slate-600">
          
          {/* Sellers Dropdown (Mega Menu) */}
          <div className="relative group cursor-pointer">
            <div className="flex items-center gap-1 transition-colors hover:text-indigo-600">
              Sellers <ChevronDown size={16} className="transition-transform duration-300 group-hover:rotate-180" />
            </div>
            
            {/* Mega Menu Dropdown */}
            <div className="absolute top-full -left-24 pt-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50 w-[650px]">
              <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-6 flex gap-6">
                
                {/* Left Big Card (Digital) */}
                <Link to="/sellers/digital" className="flex-1 bg-slate-50 hover:bg-slate-900 border border-slate-100 hover:border-slate-800 hover:shadow-2xl rounded-3xl p-6 transition-all duration-300 group/item">
                  <div className="w-14 h-14 bg-indigo-100 group-hover/item:bg-indigo-500 text-indigo-600 group-hover/item:text-white rounded-2xl flex items-center justify-center mb-5 group-hover/item:scale-110 transition-all duration-300">
                    <MonitorSmartphone size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover/item:text-white mb-2 transition-colors duration-300">Digital Products</h3>
                  <p className="text-sm text-slate-500 group-hover/item:text-slate-300 font-normal leading-relaxed transition-colors duration-300">
                    Sell software, e-books, digital art, courses, and downloadable assets instantly to buyers worldwide.
                  </p>
                </Link>

                {/* Right Big Card (Physical) */}
                <Link to="/sellers/physical" className="flex-1 bg-slate-50 hover:bg-slate-900 border border-slate-100 hover:border-slate-800 hover:shadow-2xl rounded-3xl p-6 transition-all duration-300 group/item">
                  <div className="w-14 h-14 bg-emerald-100 group-hover/item:bg-emerald-500 text-emerald-600 group-hover/item:text-white rounded-2xl flex items-center justify-center mb-5 group-hover/item:scale-110 transition-all duration-300">
                    <Package size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover/item:text-white mb-2 transition-colors duration-300">Physical Products</h3>
                  <p className="text-sm text-slate-500 group-hover/item:text-slate-300 font-normal leading-relaxed transition-colors duration-300">
                    Ship electronics, clothing, handmade goods, and physical merchandise directly to your customers.
                  </p>
                </Link>

              </div>
            </div>
          </div>

          {/* Categories Dropdown */}
          <div className="relative group cursor-pointer">
            <div className="flex items-center gap-1 transition-colors hover:text-indigo-600">
              Categories <ChevronDown size={16} className="transition-transform duration-300 group-hover:rotate-180" />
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

          <Link to="/products" className="transition-colors hover:text-indigo-600">Products</Link>
          <Link to="/messages" className="transition-colors hover:text-indigo-600">Messages</Link>
        </div>
      </div>
      
      <div className="flex items-center gap-16">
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
            <button className="p-2 rounded-full text-slate-600 hover:bg-white hover:shadow-sm transition-all">
              <User size={20} />
            </button>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full text-slate-600 hover:bg-white hover:shadow-sm transition-all"
            >
              <Menu size={20} />
            </button>
          </div>

          {/* Menu Dropdown */}
          <div className={`absolute top-full right-0 mt-3 z-50 w-48 transition-all duration-300 transform origin-top-right ${isMenuOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-2 flex flex-col gap-1">
              <button onClick={() => { setAuthModal({ isOpen: true, mode: 'signin' }); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">Sign In</button>
              <button onClick={() => { setAuthModal({ isOpen: true, mode: 'signup' }); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">Sign Up</button>
              <div className="h-px bg-slate-100 my-1 mx-2"></div>
              <Link to="/contact-us" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-bold">Contact Us</Link>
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
