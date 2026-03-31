import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { History, Trophy } from 'lucide-react';
import { db } from '../firebase';
import { Product } from '../types';
import { motion } from 'motion/react';

const PastAuctions: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
          Past <span className="text-orange-600">Auctions</span>
        </h1>
        <p className="text-gray-500 font-medium">Review previous sales and winning bids.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="space-y-4">
          {products.map(product => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4 shadow-sm"
            >
              <div className="relative">
                <img src={product.imageURL} alt={product.name} className="w-20 h-20 rounded-xl object-cover grayscale" referrerPolicy="no-referrer" />
                <div className="absolute -top-2 -right-2 bg-gray-900 text-white p-1.5 rounded-full border-2 border-white">
                  <Trophy size={12} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{product.name}</h3>
                <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Closed</p>
                <div className="flex items-center gap-4 mt-1">
                  <div>
                    <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest">Final Bid</p>
                    <p className="text-sm font-black text-gray-900">${product.currentBid}</p>
                  </div>
                  <div className="w-px h-6 bg-gray-100" />
                  <div>
                    <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest">Winner</p>
                    <p className="text-sm font-bold text-orange-600">User_{product.highestBidderId?.slice(0, 4)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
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
