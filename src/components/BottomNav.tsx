import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, PlusSquare, History, User } from 'lucide-react';

const BottomNav: React.FC = () => {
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
          `flex flex-col items-center gap-1 transition-colors ${
            isActive ? 'text-orange-600' : 'text-gray-500 hover:text-orange-400'
          }`
        }
      >
        <User size={24} />
        <span className="text-[10px] font-medium uppercase tracking-wider">Account</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
