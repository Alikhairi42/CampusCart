import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import StatusPage from './pages/StatusPage.jsx';

// Pages
import Home from './pages/Home.jsx';
import DigitalProducts from './pages/DigitalProducts.jsx';
import PhysicalProducts from './pages/PhysicalProducts.jsx';
import Cart from './pages/Cart.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Messages from './pages/Messages.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import TermsOfService from './pages/TermsOfService.jsx';
import Profile from './pages/Profile.jsx';
import ContactUs from './pages/ContactUs.jsx';
import Orders from './pages/Orders.jsx';
import Checkout from './pages/Checkout.jsx';
import PublicProfile from './pages/PublicProfile.jsx';

// Components
import Footer from './components/Footer.jsx';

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