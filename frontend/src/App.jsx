import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';

// Pages
import Home from './pages/Home.jsx';
import Sellers from './pages/Sellers.jsx';
import Products from './pages/Products.jsx';
import DigitalProducts from './pages/DigitalProducts.jsx';
import PhysicalProducts from './pages/PhysicalProducts.jsx';
import Cart from './pages/Cart.jsx';
import Messages from './pages/Messages.jsx';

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
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/health" element={<HealthCheck />} />
          
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/sellers" element={<Sellers />} />
            <Route path="/sellers/digital" element={<DigitalProducts />} />
            <Route path="/sellers/physical" element={<PhysicalProducts />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/messages" element={<Messages />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}