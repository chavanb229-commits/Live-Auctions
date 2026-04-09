import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import NewProducts from './pages/NewProducts';
import PastAuctions from './pages/PastAuctions';
import Account from './pages/Account';
import ProductDetails from './pages/ProductDetails';
import Sell from './pages/Sell';
import PaymentPage from './pages/PaymentPage';
import SellerDashboard from './pages/SellerDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-orange-100 selection:text-orange-600">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/new" element={<NewProducts />} />
            <Route path="/past" element={<PastAuctions />} />
            <Route path="/account" element={<Account />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/sell" element={<Sell />} />
            <Route path="/payment/:id" element={<PaymentPage />} />
            <Route path="/seller-dashboard" element={<SellerDashboard />} />
          </Routes>
          <BottomNav />
        </div>
      </Router>
    </AuthProvider>
  );
}
