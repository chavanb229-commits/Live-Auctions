import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot, doc, deleteDoc, orderBy } from 'firebase/firestore';
import { LogIn, LogOut, User as UserIcon, Heart, Package, Settings, ChevronRight, Trash2, Eye, ShoppingBag, LayoutDashboard, Download } from 'lucide-react';
import { auth, db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Product, WishlistItem, Order } from '../types';
import ProductCard from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { getWishlist, removeFromWishlist, WishlistItem as LocalWishlistItem } from '../lib/wishlist';

const Account: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, loading, setRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'wishlist' | 'listings' | 'orders'>('profile');
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [localWishlist, setLocalWishlist] = useState<LocalWishlistItem[]>(getWishlist());
  const [listings, setListings] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const refreshLocalWishlist = () => {
    setLocalWishlist(getWishlist());
  };

  useEffect(() => {
    window.addEventListener('wishlistUpdated', refreshLocalWishlist);
    return () => window.removeEventListener('wishlistUpdated', refreshLocalWishlist);
  }, []);

  useEffect(() => {
    if (!user) return;

    // Fetch Wishlist
    const wishlistQuery = query(collection(db, 'users', user.uid, 'wishlist'));
    const unsubscribeWishlist = onSnapshot(wishlistQuery, async (snapshot) => {
      const productIds = snapshot.docs.map(doc => doc.id);
      if (productIds.length === 0) {
        setWishlist([]);
        return;
      }
      
      const products: Product[] = [];
      for (const id of productIds) {
        const pDoc = await (await import('firebase/firestore')).getDoc(doc(db, 'products', id));
        if (pDoc.exists()) {
          products.push({ id: pDoc.id, ...pDoc.data() } as Product);
        }
      }
      setWishlist(products);
    });

    // Fetch Listings
    const listingsQuery = query(collection(db, 'products'), where('sellerId', '==', user.uid));
    const unsubscribeListings = onSnapshot(listingsQuery, (snapshot) => {
      setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });

    // Fetch Orders
    const ordersQuery = query(
      collection(db, 'orders'),
      where('buyerId', '==', user.uid),
      orderBy('orderDate', 'desc')
    );
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });

    return () => {
      unsubscribeWishlist();
      unsubscribeListings();
      unsubscribeOrders();
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <div className="w-20 h-20 bg-orange-100 rounded-3xl flex items-center justify-center mb-8">
          <LogIn size={40} className="text-orange-600" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2">Welcome Back</h1>
        <p className="text-gray-500 text-center mb-10 max-w-[280px]">Sign in to start bidding, selling, and managing your wishlist.</p>
        <button
          onClick={handleLogin}
          className="w-full max-w-xs bg-gray-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
          Continue with Google
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <h1 className="text-3xl font-black text-gray-900 mb-2">Choose Your Role</h1>
        <p className="text-gray-500 text-center mb-10">Are you here to buy or sell?</p>
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
          <button
            onClick={() => setRole('buyer')}
            className="bg-white border-2 border-gray-100 p-6 rounded-3xl flex flex-col items-center gap-3 hover:border-orange-500 transition-all group"
          >
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
              <Heart size={24} />
            </div>
            <span className="font-bold text-gray-900">Buyer</span>
          </button>
          <button
            onClick={() => setRole('seller')}
            className="bg-white border-2 border-gray-100 p-6 rounded-3xl flex flex-col items-center gap-3 hover:border-orange-500 transition-all group"
          >
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
              <Package size={24} />
            </div>
            <span className="font-bold text-gray-900">Seller</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      {/* Profile Header */}
      <div className="flex items-center gap-4 mb-10">
        <div className="w-20 h-20 rounded-3xl overflow-hidden border-4 border-white shadow-lg">
          <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-900">{profile.displayName}</h1>
          <p className="text-gray-500 text-sm font-medium">{profile.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="inline-block px-3 py-1 bg-orange-100 text-orange-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
              {profile.role}
            </div>
            {profile.role === 'seller' && (
              <button
                onClick={() => navigate('/sell')}
                className="px-3 py-1 bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-orange-600 transition-colors"
              >
                List Item
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-gray-100 p-1.5 rounded-2xl overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'profile' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setActiveTab('wishlist')}
          className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'wishlist' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Wishlist
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'orders' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Orders
        </button>
        {profile.role === 'seller' && (
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'listings' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Items
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden">
              {profile.role === 'seller' && (
                <button 
                  onClick={() => navigate('/seller-dashboard')}
                  className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors border-b border-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                      <LayoutDashboard size={20} />
                    </div>
                    <span className="font-bold text-gray-900">Seller Dashboard</span>
                  </div>
                  <ChevronRight size={20} className="text-gray-300" />
                </button>
              )}
              <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors border-b border-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <UserIcon size={20} />
                  </div>
                  <span className="font-bold text-gray-900">Edit Profile</span>
                </div>
                <ChevronRight size={20} className="text-gray-300" />
              </button>
              <button className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors border-b border-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <Settings size={20} />
                  </div>
                  <span className="font-bold text-gray-900">Settings</span>
                </div>
                <ChevronRight size={20} className="text-gray-300" />
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-between p-5 hover:bg-red-50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
                    <LogOut size={20} />
                  </div>
                  <span className="font-bold text-gray-900">Logout</span>
                </div>
                <ChevronRight size={20} className="text-gray-300" />
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'wishlist' && (
          <motion.div
            key="wishlist"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            {/* Local Storage Wishlist (Notify Me items) */}
            {localWishlist.length > 0 && (
              <div>
                <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                  <Heart size={20} className="text-orange-600" fill="currentColor" />
                  Saved Notifications
                </h3>
                <div className="space-y-4">
                  {localWishlist.map(item => (
                    <div key={item.id} className="bg-white p-4 rounded-3xl border border-gray-100 flex items-center gap-4 shadow-sm group">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate">{item.name}</h4>
                        <p className="text-[10px] text-orange-600 mt-1 uppercase font-black tracking-widest">{item.status}</p>
                        <p className="text-sm font-black text-gray-900 mt-1">${item.price}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/product/${item.id}`}
                          className="p-3 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                        >
                          <Eye size={20} />
                        </Link>
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="p-3 bg-gray-50 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Firestore Wishlist (Live items) */}
            <div>
              <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                <Heart size={20} className="text-orange-600" />
                Live Auctions
              </h3>
              {wishlist.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {wishlist.map(product => (
                    <ProductCard key={product.id} product={product} isWishlisted={true} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                  <Heart size={32} className="mx-auto text-gray-200 mb-4" />
                  <p className="text-gray-400 font-medium text-sm">No live auctions saved</p>
                </div>
              )}
            </div>

            {localWishlist.length === 0 && wishlist.length === 0 && (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <Heart size={40} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-medium">Your wishlist is empty</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-5 rounded-3xl border border-gray-100 flex flex-col gap-4 shadow-sm group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShoppingBag size={18} className="text-orange-600" />
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Order #{order.id.slice(-6)}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        order.paymentStatus === 'paid' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate">{order.productName}</h4>
                        <p className="text-xs text-gray-400 mt-1">Ordered on {new Date(order.orderDate).toLocaleDateString()}</p>
                        <p className="text-lg font-black text-gray-900 mt-2">${order.finalPrice}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => navigate(`/product/${order.productId}`)}
                          className="p-3 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                        >
                          <Eye size={20} />
                        </button>
                        <button className="p-3 bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                          <Download size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <ShoppingBag size={40} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-medium">No orders yet. Win an auction to see them here!</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'listings' && (
          <motion.div
            key="listings"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            {listings.length > 0 ? (
              <div className="space-y-4">
                {listings.map(product => (
                  <div key={product.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4 shadow-sm">
                    <img src={product.imageURL} alt={product.name} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 truncate">{product.name}</h3>
                      <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-wider">{product.status}</p>
                      <p className="text-sm font-black text-gray-900 mt-1">${product.currentBid}</p>
                    </div>
                    <button className="p-3 text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <Package size={40} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-medium">No products listed yet</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Account;
