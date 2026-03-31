import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { Search, TrendingUp, Sparkles, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

const Home: React.FC = () => {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [upcoming, setUpcoming] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const activeQuery = query(
      collection(db, 'products'),
      where('status', '==', 'active'),
      orderBy('endTime', 'asc'),
      limit(10)
    );

    const upcomingQuery = query(
      collection(db, 'products'),
      where('status', '==', 'upcoming'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribeActive = onSnapshot(activeQuery, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    });

    const unsubscribeUpcoming = onSnapshot(upcomingQuery, (snapshot) => {
      setUpcoming(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });

    return () => {
      unsubscribeActive();
      unsubscribeUpcoming();
    };
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      {/* Header & Search */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Live <span className="text-orange-600">Auctions</span>
          </h1>
          {profile?.role === 'seller' && (
            <Link
              to="/sell"
              className="bg-gray-900 text-white p-3 rounded-2xl hover:bg-orange-600 transition-all shadow-lg active:scale-95"
            >
              <Plus size={24} />
            </Link>
          )}
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full bg-gray-100 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 transition-all outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Recommended Banner */}
      <div className="mb-10 relative overflow-hidden rounded-3xl bg-gray-900 aspect-[2/1] flex items-center p-8 text-white group">
        <div className="relative z-10 max-w-[60%]">
          <div className="flex items-center gap-2 text-orange-400 text-[10px] font-bold uppercase tracking-widest mb-2">
            <Sparkles size={12} />
            Featured Auction
          </div>
          <h2 className="text-2xl font-black mb-4 leading-tight">Vintage Rolex Submariner 1968</h2>
          <button className="bg-white text-gray-900 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-orange-500 hover:text-white transition-all">
            Bid Now
          </button>
        </div>
        <img 
          src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=1000" 
          alt="Featured" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/40 to-transparent" />
      </div>

      {/* Live Auctions Grid */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-orange-600" />
            <h2 className="text-xl font-black text-gray-900">Live Now</h2>
          </div>
          <button className="text-xs font-bold text-gray-400 uppercase tracking-wider hover:text-orange-600 transition-colors">See All</button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[3/4] bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No live auctions found</p>
          </div>
        )}
      </div>

      {/* Upcoming Products */}
      {upcoming.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-gray-900">Upcoming</h2>
            <button className="text-xs font-bold text-gray-400 uppercase tracking-wider hover:text-orange-600 transition-colors">Notify Me</button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {upcoming.map(product => (
              <div key={product.id} className="min-w-[200px] bg-white rounded-2xl border border-gray-100 p-3 shadow-sm">
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 mb-3">
                  <img src={product.imageURL} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{product.name}</h3>
                <p className="text-xs text-gray-400 mt-1">Starts at ${product.startingPrice}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
