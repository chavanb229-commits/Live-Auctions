import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, setDoc, collection } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product, Order } from '../types';
import { motion } from 'motion/react';
import { CreditCard, Smartphone, Landmark, CheckCircle, ArrowLeft, ShieldCheck } from 'lucide-react';

const PaymentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as Product;
        if (data.highestBidderId !== auth.currentUser?.uid) {
          navigate('/');
          return;
        }
        setProduct({ id: docSnap.id, ...data });
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id, navigate]);

  const handlePayment = async () => {
    if (!product || !auth.currentUser) return;
    setProcessing(true);

    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const orderId = `order_${Date.now()}`;
      const order: Order = {
        id: orderId,
        productId: product.id,
        productName: product.name,
        sellerId: product.sellerId,
        buyerId: auth.currentUser.uid,
        buyerName: auth.currentUser.displayName || 'Anonymous',
        buyerEmail: auth.currentUser.email || '',
        finalPrice: product.currentBid,
        paymentStatus: 'paid',
        paymentMethod: paymentMethod,
        orderDate: new Date().toISOString(),
      };

      // Create order
      await setDoc(doc(db, 'orders', orderId), order);

      // Update product payment status
      await updateDoc(doc(db, 'products', product.id), {
        paymentStatus: 'paid'
      });

      setSuccess(true);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle size={48} />
        </motion.div>
        <h1 className="text-3xl font-black text-gray-900 mb-2">Payment Successful!</h1>
        <p className="text-gray-500 text-center mb-10">Your order has been placed successfully. The seller will be notified.</p>
        <button
          onClick={() => navigate('/account')}
          className="w-full max-w-xs bg-gray-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all active:scale-[0.98]"
        >
          Go to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-500 font-bold hover:text-gray-900 transition-colors">
        <ArrowLeft size={20} />
        Back
      </button>

      <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Complete <span className="text-orange-600">Payment</span></h1>
      <p className="text-gray-500 font-medium mb-8">Securely pay for your won auction item.</p>

      <div className="bg-gray-50 rounded-3xl p-6 mb-8 border border-gray-100">
        <div className="flex gap-4 mb-4">
          <img src={product.imageURL} alt={product.name} className="w-20 h-20 rounded-2xl object-cover" />
          <div>
            <h3 className="font-bold text-gray-900">{product.name}</h3>
            <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-wider">Winning Bid</p>
            <p className="text-xl font-black text-gray-900">${product.currentBid}</p>
          </div>
        </div>
        <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
          <span className="text-gray-500 font-bold">Total Amount</span>
          <span className="text-2xl font-black text-orange-600">${product.currentBid}</span>
        </div>
      </div>

      <div className="space-y-4 mb-10">
        <h3 className="font-black text-gray-900 mb-4">Select Payment Method</h3>
        
        <button
          onClick={() => setPaymentMethod('card')}
          className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
            paymentMethod === 'card' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${paymentMethod === 'card' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              <CreditCard size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-gray-900">Credit / Debit Card</p>
              <p className="text-xs text-gray-400">Visa, Mastercard, AMEX</p>
            </div>
          </div>
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'card' ? 'border-orange-500 bg-orange-500' : 'border-gray-200'}`}>
            {paymentMethod === 'card' && <div className="w-2 h-2 bg-white rounded-full" />}
          </div>
        </button>

        <button
          onClick={() => setPaymentMethod('upi')}
          className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
            paymentMethod === 'upi' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${paymentMethod === 'upi' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              <Smartphone size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-gray-900">UPI Payment</p>
              <p className="text-xs text-gray-400">Google Pay, PhonePe, Paytm</p>
            </div>
          </div>
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'upi' ? 'border-orange-500 bg-orange-500' : 'border-gray-200'}`}>
            {paymentMethod === 'upi' && <div className="w-2 h-2 bg-white rounded-full" />}
          </div>
        </button>

        <button
          onClick={() => setPaymentMethod('netbanking')}
          className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
            paymentMethod === 'netbanking' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${paymentMethod === 'netbanking' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              <Landmark size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-gray-900">Net Banking</p>
              <p className="text-xs text-gray-400">All major Indian banks</p>
            </div>
          </div>
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'netbanking' ? 'border-orange-500 bg-orange-500' : 'border-gray-200'}`}>
            {paymentMethod === 'netbanking' && <div className="w-2 h-2 bg-white rounded-full" />}
          </div>
        </button>
      </div>

      <div className="bg-blue-50 p-4 rounded-2xl flex items-center gap-3 mb-8">
        <ShieldCheck className="text-blue-600" size={24} />
        <p className="text-xs text-blue-600 font-medium">Your payment information is encrypted and secure. We use industry-standard security protocols.</p>
      </div>

      <button
        onClick={handlePayment}
        disabled={processing}
        className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {processing ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          `Pay $${product.currentBid} Now`
        )}
      </button>
    </div>
  );
};

export default PaymentPage;
