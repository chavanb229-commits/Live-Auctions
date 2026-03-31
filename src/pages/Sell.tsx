import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Camera, DollarSign, Calendar, Tag, FileText, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

const Sell: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startingPrice: '',
    duration: '24', // hours
    imageURL: '',
    status: 'active' as 'active' | 'upcoming',
  });

  if (!user || profile?.role !== 'seller') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <h1 className="text-2xl font-black text-gray-900 mb-4 text-center">Only Sellers can list products</h1>
        <button onClick={() => navigate('/account')} className="text-orange-600 font-bold flex items-center gap-2">
          Go to Account
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endTime = new Date();
      endTime.setHours(endTime.getHours() + parseInt(formData.duration));

      const productData = {
        name: formData.name,
        description: formData.description,
        startingPrice: Number(formData.startingPrice),
        currentBid: Number(formData.startingPrice),
        highestBidderId: null,
        sellerId: user.uid,
        status: formData.status,
        endTime: endTime.toISOString(),
        createdAt: new Date().toISOString(),
        imageURL: formData.imageURL || `https://picsum.photos/seed/${formData.name}/800/600`,
      };

      await addDoc(collection(db, 'products'), productData);
      navigate('/account');
    } catch (error) {
      console.error('Failed to list product:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <h1 className="text-2xl font-black text-gray-900">List an <span className="text-orange-600">Auction</span></h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Placeholder */}
        <div className="aspect-video bg-gray-100 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 group hover:border-orange-500 transition-all cursor-pointer overflow-hidden relative">
          {formData.imageURL ? (
            <img src={formData.imageURL} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <>
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-orange-500 group-hover:text-white transition-all">
                <Camera size={24} />
              </div>
              <span className="text-sm font-bold text-gray-400 group-hover:text-orange-600 transition-colors">Add Product Image</span>
            </>
          )}
          <input 
            type="url" 
            placeholder="Paste Image URL (for demo)" 
            className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm border-none rounded-xl px-4 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-500/20 outline-none"
            value={formData.imageURL}
            onChange={(e) => setFormData(prev => ({ ...prev, imageURL: e.target.value }))}
          />
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Product Name"
              required
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div className="relative">
            <FileText className="absolute left-4 top-4 text-gray-400" size={20} />
            <textarea
              placeholder="Description"
              required
              rows={4}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none transition-all resize-none"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="number"
                placeholder="Starting Price"
                required
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                value={formData.startingPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, startingPrice: e.target.value }))}
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none transition-all appearance-none"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
              >
                <option value="1">1 Hour</option>
                <option value="12">12 Hours</option>
                <option value="24">24 Hours</option>
                <option value="48">48 Hours</option>
                <option value="168">7 Days</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, status: 'active' }))}
              className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all ${
                formData.status === 'active' ? 'bg-orange-600 text-white shadow-lg' : 'bg-white text-orange-600'
              }`}
            >
              Start Now
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, status: 'upcoming' }))}
              className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all ${
                formData.status === 'upcoming' ? 'bg-orange-600 text-white shadow-lg' : 'bg-white text-orange-600'
              }`}
            >
              Schedule
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles size={24} />
              Publish Auction
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Sell;
