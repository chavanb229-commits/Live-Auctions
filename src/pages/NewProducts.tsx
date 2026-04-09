import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { Sparkles, ArrowRight, Timer, Bell, Star, Clock, CheckCircle2, Heart } from 'lucide-react';
import { formatDistanceToNow, isPast, intervalToDuration } from 'date-fns';
import { db } from '../firebase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { addToWishlist, isInWishlist } from '../lib/wishlist';

// Vintage Product Interface
interface VintageProduct {
  id: string;
  name: string;
  description: string;
  imageURL: string;
  startingPrice: number;
  startDate: string; // ISO 8601
  isRare: boolean;
}

// Static Vintage Products Data
const VINTAGE_PRODUCTS: VintageProduct[] = [
  {
    id: 'v1',
    name: 'Vintage Rolex Watch (1968)',
    description: 'A timeless masterpiece of horology, featuring the iconic Oyster case and mechanical movement.',
    imageURL: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=800',
    startingPrice: 4500,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days from now
    isRare: true,
  },
  {
    id: 'v2',
    name: 'Classic Polaroid Camera',
    description: 'The legendary instant camera that captured a generation. Fully functional with original strap.',
    imageURL: 'https://images.unsplash.com/photo-1526170315873-3a56162824cf?auto=format&fit=crop&q=80&w=800',
    startingPrice: 120,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(), // 48 hours from now
    isRare: false,
  },
  {
    id: 'v3',
    name: 'Antique Wooden Radio',
    description: 'Exquisite 1940s craftsmanship with warm tube sound and polished mahogany finish.',
    imageURL: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&q=80&w=800',
    startingPrice: 350,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(), // 72 hours from now
    isRare: true,
  },
  {
    id: 'v4',
    name: 'Vintage Leather Jacket',
    description: 'Distressed brown leather biker jacket from the 70s. Authentic patina and heavy-duty zippers.',
    imageURL: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800',
    startingPrice: 280,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 5).toISOString(), // 5 hours from now
    isRare: false,
  },
  {
    id: 'v5',
    name: 'Retro Typewriter',
    description: 'Classic mechanical typewriter in mint condition. Perfect for writers and vintage enthusiasts.',
    imageURL: 'https://images.unsplash.com/photo-1519337265831-281ec6cc8514?auto=format&fit=crop&q=80&w=800',
    startingPrice: 180,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(), // 12 hours from now
    isRare: false,
  },
  {
    id: 'v6',
    name: 'Old Vinyl Record Player',
    description: 'High-fidelity turntable with built-in speakers. Experience music the way it was intended.',
    imageURL: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=800',
    startingPrice: 420,
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 36).toISOString(), // 36 hours from now
    isRare: true,
  },
];

// Reusable Vintage Product Card Component
const VintageProductCard: React.FC<{ product: VintageProduct; onNotify: (msg: string) => void }> = ({ product, onNotify }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isNotified, setIsNotified] = useState(isInWishlist(product.id));

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const start = new Date(product.startDate);
      
      if (isPast(start)) {
        setTimeLeft('Starting Now');
        return;
      }

      const duration = intervalToDuration({ start: now, end: start });
      
      const parts = [];
      if (duration.days) parts.push(`${duration.days}d`);
      if (duration.hours) parts.push(`${duration.hours}h`);
      if (duration.minutes) parts.push(`${duration.minutes}m`);
      if (duration.seconds) parts.push(`${duration.seconds}s`);
      
      setTimeLeft(parts.length > 0 ? parts.join(' ') : 'Starting Now');
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [product.startDate]);

  const handleNotify = () => {
    if (isNotified) return;

    const result = addToWishlist({
      id: product.id,
      name: product.name,
      image: product.imageURL,
      price: product.startingPrice,
      status: 'upcoming'
    });

    if (result.success) {
      setIsNotified(true);
    }
    onNotify(result.message);
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group relative"
    >
      {/* Rare Badge */}
      {product.isRare && (
        <div className="absolute top-4 left-4 z-10 bg-orange-600 text-white px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
          <Star size={12} fill="currentColor" />
          <span className="text-[10px] font-black uppercase tracking-widest">Rare</span>
        </div>
      )}

      {/* Upcoming Label */}
      <div className="absolute top-4 right-4 z-10 bg-gray-900/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
        Upcoming
      </div>

      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.imageURL}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="p-5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-2">
          <Clock size={12} />
          Starts {timeLeft}
        </div>

        <h3 className="font-black text-gray-900 mb-1 leading-tight group-hover:text-orange-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex justify-between items-end mb-5">
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Starting Price</p>
            <p className="text-xl font-black text-gray-900">${product.startingPrice}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Start Date</p>
            <p className="text-xs font-bold text-gray-600">
              {new Date(product.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        <button
          onClick={handleNotify}
          disabled={isNotified}
          className={`w-full py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${
            isNotified 
              ? 'bg-orange-100 text-orange-600 cursor-not-allowed' 
              : 'bg-gray-900 text-white hover:bg-orange-600 active:scale-[0.98]'
          }`}
        >
          {isNotified ? (
            <>
              <CheckCircle2 size={18} />
              Added to Wishlist
            </>
          ) : (
            <>
              <Bell size={18} />
              Notify Me
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};

const NewProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      {/* Existing Newly Added Section */}
      <div className="mb-12">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
            Newly <span className="text-orange-600">Added</span>
          </h1>
          <p className="text-gray-500 font-medium">Discover the latest treasures hitting the auction block.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[3/4] bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <Sparkles size={40} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-medium">No new products yet</p>
          </div>
        )}
      </div>

      {/* New Upcoming Vintage Auctions Section */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
              Upcoming <span className="text-orange-600">Vintage</span>
            </h2>
            <p className="text-gray-500 font-medium">Exclusive collection of rare historical artifacts.</p>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
            <Timer size={24} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {VINTAGE_PRODUCTS.map(product => (
            <VintageProductCard key={product.id} product={product} onNotify={showToast} />
          ))}
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-24 left-1/2 z-[100] bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-2 whitespace-nowrap"
          >
            {toast.includes('❤️') ? <Heart size={16} fill="currentColor" className="text-red-500" /> : <Bell size={16} />}
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NewProducts;
