import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, PlusSquare, History, User, Heart } from 'lucide-react';
import { getWishlist } from '../lib/wishlist';

const BottomNav: React.FC = () => {
  const [wishlistCount, setWishlistCount] = useState(getWishlist().length);

  useEffect(() => {
    const updateCount = () => {
      setWishlistCount(getWishlist().length);
    };

    window.addEventListener('wishlistUpdated', updateCount);
    return () => window.removeEventListener('wishlistUpdated', updateCount);
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-50">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive ? 'text-orange-600' : 'text-gray-500 hover:text-orange-400'
          }`
        }
      >
        <Home size={24} />
        <span className="text-[10px] font-medium uppercase tracking-wider">Home</span>
      </NavLink>

      <NavLink
        to="/new"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive ? 'text-orange-600' : 'text-gray-500 hover:text-orange-400'
          }`
        }
      >
        <PlusSquare size={24} />
        <span className="text-[10px] font-medium uppercase tracking-wider">New</span>
      </NavLink>

      <NavLink
        to="/past"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive ? 'text-orange-600' : 'text-gray-500 hover:text-orange-400'
          }`
        }
      >
        <History size={24} />
        <span className="text-[10px] font-medium uppercase tracking-wider">Past</span>
      </NavLink>

      <NavLink
        to="/account"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors relative ${
            isActive ? 'text-orange-600' : 'text-gray-500 hover:text-orange-400'
          }`
        }
      >
        <div className="relative">
          <User size={24} />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
              {wishlistCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-medium uppercase tracking-wider">Account</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
