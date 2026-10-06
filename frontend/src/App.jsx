import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import StatusPage from './pages/StatusPage';

// Pages
import Home from './pages/Home';
import DigitalProducts from './pages/DigitalProducts';
import PhysicalProducts from './pages/PhysicalProducts';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import Messages from './pages/Messages';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Profile from './pages/Profile';
import ContactUs from './pages/ContactUs';
import Orders from './pages/Orders';
import Checkout from './pages/Checkout';
import PublicProfile from './pages/PublicProfile';

// Components
import Footer from './components/shared/Footer';

function HealthCheck() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then(setHealth)
      .catch(() => setHealth({ status: "unreachable" }));
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Transcendence — pipeline check</h1>
      <p>Frontend is up. Backend health check:</p>
      <pre>{health ? JSON.stringify(health, null, 2) : "loading..."}</pre>
    </div>
  );
}

function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/health" element={<HealthCheck />} />

            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/sellers/digital" element={<DigitalProducts />} />
              <Route path="/sellers/physical" element={<PhysicalProducts />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/privacypolicy" element={<PrivacyPolicy />} />
              <Route path="/termsofservice" element={<TermsOfService />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/seller/:id" element={<PublicProfile />} />
              <Route path="/contact-us" element={<ContactUs />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/status" element={<StatusPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}