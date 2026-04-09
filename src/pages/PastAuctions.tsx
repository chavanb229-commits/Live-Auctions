import React, { useEffect, useState, useMemo } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { History, Trophy, Eye, TrendingUp, Calendar, Filter } from 'lucide-react';
import { db } from '../firebase';
import { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

// Sample Past Auction Data
const SAMPLE_PAST_AUCTIONS = [
  {
    id: 'p1',
    name: 'Vintage Rolex Submariner (1968)',
    description: 'A classic 1968 Rolex Submariner in excellent condition. Original dial and bezel.',
    imageURL: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=800',
    startingPrice: 5000,
    currentBid: 12500,
    totalBids: 42,
    winnerName: 'WatchCollector99',
    endTime: '2026-03-15T14:30:00Z',
    isTopSale: true,
  },
  {
    id: 'p2',
    name: 'Antique Pocket Watch',
    description: '19th-century gold-plated pocket watch with intricate engravings.',
    imageURL: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ad5?auto=format&fit=crop&q=80&w=800',
    startingPrice: 200,
    currentBid: 850,
    totalBids: 18,
    winnerName: 'VintageLover',
    endTime: '2026-03-10T10:00:00Z',
    isTopSale: false,
  },
  {
    id: 'p3',
    name: 'Retro Polaroid Camera',
    description: 'Classic 1970s Polaroid camera, fully functional with original case.',
    imageURL: 'https://images.unsplash.com/photo-1526170315873-3a56162824cf?auto=format&fit=crop&q=80&w=800',
    startingPrice: 50,
    currentBid: 210,
    totalBids: 12,
    winnerName: 'PhotoFanatic',
    endTime: '2026-03-20T18:45:00Z',
    isTopSale: false,
  },
  {
    id: 'p4',
    name: 'Classic Vinyl Record Player',
    description: 'High-fidelity turntable from the golden era of audio.',
    imageURL: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=800',
    startingPrice: 150,
    currentBid: 580,
    totalBids: 25,
    winnerName: 'AudiophileX',
    endTime: '2026-03-25T21:00:00Z',
    isTopSale: false,
  },
  {
    id: 'p5',
    name: 'Old Wooden Wall Clock',
    description: 'Handcrafted oak wall clock with a beautiful pendulum swing.',
    imageURL: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&q=80&w=800',
    startingPrice: 100,
    currentBid: 420,
    totalBids: 15,
    winnerName: 'HomeDecorExpert',
    endTime: '2026-03-28T12:30:00Z',
    isTopSale: false,
  },
  {
    id: 'p6',
    name: 'Vintage Typewriter',
    description: 'Mechanical typewriter from the 1950s, perfect for writers and collectors.',
    imageURL: 'https://images.unsplash.com/photo-1519337265831-281ec6cc8514?auto=format&fit=crop&q=80&w=800',
    startingPrice: 80,
    currentBid: 340,
    totalBids: 21,
    winnerName: 'WriterSoul',
    endTime: '2026-03-30T16:00:00Z',
    isTopSale: false,
  },
];

const PastProductCard: React.FC<{ product: any }> = ({ product }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group relative"
    >
      {/* Dimmed Overlay for Sold Items */}
      <div className="absolute inset-0 bg-gray-900/5 z-0 pointer-events-none" />

      {/* Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-gray-900 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
          Sold
        </div>
        {product.isTopSale && (
          <div className="bg-orange-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1">
            <Trophy size={10} fill="currentColor" />
            Top Sale
          </div>
        )}
      </div>

      <div className="aspect-[4/3] overflow-hidden bg-gray-100 grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500">
        <img
          src={product.imageURL}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="p-5 relative z-10">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          <Calendar size={12} />
          Ended {new Date(product.endTime).toLocaleDateString()}
        </div>

        <h3 className="font-black text-gray-900 mb-1 leading-tight group-hover:text-orange-600 transition-colors truncate">
          {product.name}
        </h3>
        <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed">
          {product.description}
        </p>
        
        <div className="grid grid-cols-2 gap-4 mb-5 p-3 bg-gray-50 rounded-2xl border border-gray-100">
          <div>
            <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest">Starting</p>
            <p className="text-sm font-bold text-gray-500">${product.startingPrice}</p>
          </div>
          <div className="text-right">
            <p className="text-[8px] text-orange-500 uppercase font-bold tracking-widest">Final Bid</p>
            <p className="text-lg font-black text-gray-900">${product.currentBid}</p>
          </div>
          <div>
            <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest">Winner</p>
            <p className="text-xs font-bold text-orange-600 truncate">{product.winnerName || `User_${product.highestBidderId?.slice(0, 4)}`}</p>
          </div>
          <div className="text-right">
            <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest">Total Bids</p>
            <p className="text-xs font-bold text-gray-900">{product.totalBids || 0}</p>
          </div>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="w-full py-3 rounded-2xl font-black text-sm bg-gray-100 text-gray-900 hover:bg-gray-200 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Eye size={18} />
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

const PastAuctions: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'highest'>('recent');

  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      where('status', '==', 'closed'),
      orderBy('endTime', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const allAuctions = useMemo(() => {
    // Combine Firestore data with Sample data
    const combined = [...products, ...SAMPLE_PAST_AUCTIONS];
    // Remove duplicates if any (by ID)
    const unique = combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    
    // Sort
    if (sortBy === 'recent') {
      return unique.sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime());
    } else {
      return unique.sort((a, b) => (b.currentBid || 0) - (a.currentBid || 0));
    }
  }, [products, sortBy]);

  return (
    <div className="pb-24 pt-6 px-4 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">
            Past <span className="text-orange-600">Auctions</span>
          </h1>
          <p className="text-gray-500 font-medium">Review previous sales and winning bids.</p>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-2xl self-start">
          <button
            onClick={() => setSortBy('recent')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              sortBy === 'recent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <History size={14} />
            Recent
          </button>
          <button
            onClick={() => setSortBy('highest')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              sortBy === 'highest' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <TrendingUp size={14} />
            Highest Price
          </button>
        </div>
      </div>

      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="aspect-[3/4] bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : allAuctions.length > 0 ? (
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {allAuctions.map(product => (
              <PastProductCard key={product.id} product={product} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
          <History size={40} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-400 font-medium">No past auctions found</p>
        </div>
      )}
    </div>
  );
};

export default PastAuctions;
