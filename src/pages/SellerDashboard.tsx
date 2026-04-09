import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Order, Product } from '../types';
import { motion } from 'motion/react';
import { DollarSign, Package, Clock, CheckCircle, ArrowLeft, TrendingUp, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SellerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    totalSales: 0,
    pendingPayments: 0,
    paidOrders: 0
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'orders'),
      where('sellerId', '==', auth.currentUser.uid),
      orderBy('orderDate', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(ordersData);

      const newStats = ordersData.reduce((acc, order) => {
        if (order.paymentStatus === 'paid') {
          acc.totalEarnings += order.finalPrice;
          acc.paidOrders += 1;
        } else {
          acc.pendingPayments += 1;
        }
        acc.totalSales += 1;
        return acc;
      }, { totalEarnings: 0, totalSales: 0, pendingPayments: 0, paidOrders: 0 });

      setStats(newStats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-500 font-bold hover:text-gray-900 transition-colors">
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Seller <span className="text-orange-600">Dashboard</span></h1>
          <p className="text-gray-500 font-medium">Track your earnings and manage your sales.</p>
        </div>
        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
          <TrendingUp size={24} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4">
            <DollarSign size={20} />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Total Earnings</p>
          <p className="text-2xl font-black text-gray-900">${stats.totalEarnings}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Package size={20} />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Total Sales</p>
          <p className="text-2xl font-black text-gray-900">{stats.totalSales}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4">
            <Clock size={20} />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Pending</p>
          <p className="text-2xl font-black text-gray-900">{stats.pendingPayments}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <CheckCircle size={20} />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Paid</p>
          <p className="text-2xl font-black text-gray-900">{stats.paidOrders}</p>
        </div>
      </div>

      <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
        <Package size={24} className="text-orange-600" />
        Recent Sales
      </h2>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center gap-6"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    order.paymentStatus === 'paid' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                  }`}>
                    {order.paymentStatus}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 truncate mb-1">{order.productName}</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Users size={14} />
                    <span>{order.buyerName}</span>
                  </div>
                  <div className="text-xs text-gray-400">{order.buyerEmail}</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 pt-4 md:pt-0">
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Final Price</p>
                  <p className="text-xl font-black text-gray-900">${order.finalPrice}</p>
                </div>
                <button
                  onClick={() => navigate(`/product/${order.productId}`)}
                  className="p-3 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-2xl transition-all"
                >
                  <Package size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
          <Package size={48} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-400 font-medium">No sales yet. Keep listing items!</p>
          <button
            onClick={() => navigate('/sell')}
            className="mt-6 px-6 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all"
          >
            List New Item
          </button>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
