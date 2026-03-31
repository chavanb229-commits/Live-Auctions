import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Timer } from 'lucide-react';
import { formatDistanceToNow, isPast } from 'date-fns';
import { motion } from 'motion/react';
import { doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    if (!user) return;
    const wishlistDoc = doc(db, 'users', user.uid, 'wishlist', product.id);
    const unsubscribe = onSnapshot(wishlistDoc, (snapshot) => {
      setIsWishlisted(snapshot.exists());
    });
    return () => unsubscribe();
  }, [user, product.id]);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/account');
      return;
    }

    const wishlistDoc = doc(db, 'users', user.uid, 'wishlist', product.id);
    if (isWishlisted) {
      await deleteDoc(wishlistDoc);
    } else {
      await setDoc(wishlistDoc, {
        productId: product.id,
        addedAt: new Date().toISOString(),
      });
    }
  };

  useEffect(() => {
    const updateTimer = () => {
      const end = new Date(product.endTime);
      if (isPast(end)) {
        setTimeLeft('Auction Ended');
      } else {
        setTimeLeft(formatDistanceToNow(end, { addSuffix: true }));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [product.endTime]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative"
    >
      <button
        onClick={toggleWishlist}
        className={`absolute top-3 right-3 p-2 rounded-full z-10 transition-colors ${
          isWishlisted ? 'bg-orange-500 text-white' : 'bg-white/80 text-gray-400 hover:text-orange-500'
        }`}
      >
        <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
      </button>

      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-[4/3] overflow-hidden bg-gray-100">
          <img
            src={product.imageURL || 'https://picsum.photos/seed/product/400/300'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="p-4">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-orange-600 uppercase tracking-widest mb-2">
            <Timer size={12} />
            {timeLeft}
          </div>

          <h3 className="font-bold text-gray-900 line-clamp-1 mb-1">{product.name}</h3>
          
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Start Price</p>
              <p className="text-sm font-medium text-gray-500">${product.startingPrice}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-orange-500 uppercase font-bold tracking-wider">Current Bid</p>
              <p className="text-lg font-black text-gray-900">${product.currentBid}</p>
            </div>
          </div>

          <button className="w-full mt-4 bg-gray-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors active:scale-[0.98]">
            Bid Now
          </button>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
