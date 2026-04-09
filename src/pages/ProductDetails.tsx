import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, updateDoc, collection, addDoc, query, orderBy, limit, serverTimestamp, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Bid } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow, isPast } from 'date-fns';
import { ArrowLeft, Gavel, Heart, Share2, Timer, User, TrendingUp, History, Trophy, CreditCard, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [bidding, setBidding] = useState(false);

  useEffect(() => {
    if (!id) return;

    const unsubscribeProduct = onSnapshot(doc(db, 'products', id), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Product;
        setProduct({ id: snapshot.id, ...data });
        setBidAmount(data.currentBid + 10); // Default next bid
      }
      setLoading(false);
    });

    const bidsQuery = query(
      collection(db, 'products', id, 'bids'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const unsubscribeBids = onSnapshot(bidsQuery, (snapshot) => {
      setBids(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bid)));
    });

    if (user) {
      const wishlistDoc = doc(db, 'users', user.uid, 'wishlist', id);
      const unsubscribeWishlist = onSnapshot(wishlistDoc, (snapshot) => {
        setIsWishlisted(snapshot.exists());
      });
      return () => {
        unsubscribeProduct();
        unsubscribeBids();
        unsubscribeWishlist();
      };
    }

    return () => {
      unsubscribeProduct();
      unsubscribeBids();
    };
  }, [id, user]);

  useEffect(() => {
    if (!product) return;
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
  }, [product]);

  const handleBid = async () => {
    if (!user || !profile || !product || !id) {
      navigate('/account');
      return;
    }

    if (bidAmount <= product.currentBid) {
      alert('Bid must be higher than current bid');
      return;
    }

    setBidding(true);
    try {
      const bidData = {
        productId: id,
        bidderId: user.uid,
        bidderName: profile.displayName,
        amount: bidAmount,
        timestamp: new Date().toISOString(),
      };

      await addDoc(collection(db, 'products', id, 'bids'), bidData);
      await updateDoc(doc(db, 'products', id), {
        currentBid: bidAmount,
        highestBidderId: user.uid,
      });
    } catch (error) {
      console.error('Bidding failed:', error);
    } finally {
      setBidding(false);
    }
  };

  const toggleWishlist = async () => {
    if (!user || !id) {
      navigate('/account');
      return;
    }

    const wishlistDoc = doc(db, 'users', user.uid, 'wishlist', id);
    if (isWishlisted) {
      await deleteDoc(wishlistDoc);
    } else {
      await setDoc(wishlistDoc, {
        productId: id,
        addedAt: new Date().toISOString(),
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <h1 className="text-2xl font-black text-gray-900 mb-4">Product Not Found</h1>
        <button onClick={() => navigate('/')} className="text-orange-600 font-bold flex items-center gap-2">
          <ArrowLeft size={20} /> Back to Home
        </button>
      </div>
    );
  }

  const isEnded = isPast(new Date(product.endTime));
  const isWinner = isEnded && product.highestBidderId === user?.uid;
  const isPaid = product.paymentStatus === 'paid';

  return (
    <div className="pb-32 bg-white min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-4 py-4 flex items-center justify-between border-b border-gray-50">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <div className="flex items-center gap-2">
          <button onClick={toggleWishlist} className={`p-2 rounded-full transition-colors ${isWishlisted ? 'text-orange-500' : 'text-gray-400'}`}>
            <Heart size={24} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-900 rounded-full transition-colors">
            <Share2 size={24} />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        <img 
          src={product.imageURL} 
          alt={product.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between shadow-xl">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEnded ? 'bg-gray-100 text-gray-400' : 'bg-orange-100 text-orange-600'}`}>
                <Timer size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{isEnded ? 'Auction Status' : 'Time Remaining'}</p>
                <p className={`text-sm font-black ${isEnded ? 'text-gray-400' : 'text-gray-900'}`}>{timeLeft}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">{isEnded ? 'Final Price' : 'Current Bid'}</p>
              <p className="text-xl font-black text-gray-900">${product.currentBid}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Winner Banner */}
      {isWinner && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-6 mt-6 p-6 bg-orange-600 rounded-3xl text-white shadow-xl shadow-orange-200 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Trophy size={24} />
            </div>
            <div>
              <h3 className="font-black text-lg">You Won!</h3>
              <p className="text-orange-100 text-xs font-bold uppercase tracking-widest">{isPaid ? 'Payment Completed' : 'Payment Pending'}</p>
            </div>
          </div>
          {!isPaid && (
            <button
              onClick={() => navigate(`/payment/${product.id}`)}
              className="px-6 py-3 bg-white text-orange-600 rounded-xl font-black text-sm hover:bg-orange-50 transition-all active:scale-[0.98]"
            >
              Pay Now
            </button>
          )}
          {isPaid && (
            <div className="flex items-center gap-2 text-orange-100 font-black text-sm">
              <CheckCircle size={20} />
              Paid
            </div>
          )}
        </motion.div>
      )}

      {/* Content */}
      <div className="px-6 pt-8">
        <div className="flex items-center gap-2 text-orange-600 font-bold text-xs uppercase tracking-widest mb-2">
          <TrendingUp size={14} />
          {bids.length} Bids placed
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-4 leading-tight">{product.name}</h1>
        
        <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="w-12 h-12 bg-gray-200 rounded-xl overflow-hidden">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${product.sellerId}`} alt="Seller" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Seller</p>
            <p className="font-bold text-gray-900">Premium Collector</p>
          </div>
          <button className="ml-auto text-xs font-bold text-orange-600 uppercase tracking-wider">View Profile</button>
        </div>

        <div className="mb-10">
          <h2 className="text-lg font-black text-gray-900 mb-3">Description</h2>
          <p className="text-gray-500 leading-relaxed">{product.description}</p>
        </div>

        {/* Recent Bids */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <History size={20} className="text-gray-400" />
            <h2 className="text-lg font-black text-gray-900">Bid History</h2>
          </div>
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {bids.map((bid, index) => (
                <motion.div
                  key={bid.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center justify-between p-4 rounded-2xl border ${
                    index === 0 ? 'bg-orange-50 border-orange-100' : 'bg-white border-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{bid.bidderName}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{formatDistanceToNow(new Date(bid.timestamp), { addSuffix: true })}</p>
                    </div>
                  </div>
                  <p className={`font-black ${index === 0 ? 'text-orange-600 text-lg' : 'text-gray-900'}`}>${bid.amount}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            {bids.length === 0 && (
              <p className="text-center py-6 text-gray-400 font-medium italic">No bids yet. Be the first!</p>
            )}
          </div>
        </div>
      </div>

      {/* Bid Action Bar */}
      {!isEnded && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-6 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 flex items-center bg-gray-100 rounded-2xl px-4 py-3">
                <span className="text-gray-400 font-bold mr-2">$</span>
                <input
                  type="number"
                  className="bg-transparent border-none outline-none font-black text-gray-900 w-full"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(Number(e.target.value))}
                  min={product.currentBid + 1}
                />
              </div>
              <div className="flex gap-2">
                {[10, 50, 100].map(inc => (
                  <button
                    key={inc}
                    onClick={() => setBidAmount(prev => prev + inc)}
                    className="w-12 h-12 bg-gray-50 text-gray-900 rounded-xl font-bold text-xs hover:bg-orange-500 hover:text-white transition-all border border-gray-100"
                  >
                    +{inc}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleBid}
              disabled={bidding}
              className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
            >
              {bidding ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Gavel size={24} />
                  Place Bid
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
