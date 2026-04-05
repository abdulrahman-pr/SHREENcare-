import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Moon, Sun, Globe, LogOut, Settings, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../lib/utils';

export const Header: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const { wishlist } = useWishlist();
  const { lang, setLang, t, isRTL } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const wishlistCount = wishlist.length;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-pink-100 dark:border-gray-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full pink-gradient flex items-center justify-center text-white font-bold text-xl">
            C
          </div>
          <span className="text-xl font-bold pink-gradient-text hidden sm:block">Cosmetica</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="hover:text-primary transition-colors">{t('home')}</Link>
          <Link to="/products" className="hover:text-primary transition-colors">{t('products')}</Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1 hover:text-primary transition-colors">
              <Settings size={18} />
              {t('admin')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="p-2 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-1"
            aria-label="Toggle Language"
          >
            <Globe size={20} />
            <span className="text-xs font-bold uppercase">{lang}</span>
          </button>

          <Link
            to="/wishlist"
            className="p-2 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors relative"
            aria-label="Wishlist"
          >
            <Heart size={20} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="p-2 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors relative"
            aria-label="Cart"
          >
            <ShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative group">
              <button className="flex items-center gap-2 p-1 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-gray-800 flex items-center justify-center">
                    <User size={18} className="text-primary" />
                  </div>
                )}
              </button>
              <div className={cn(
                "absolute top-full mt-2 w-48 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-pink-50 dark:border-gray-800 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200",
                isRTL ? "left-0" : "right-0"
              )}>
                <div className="px-4 py-2 border-b border-pink-50 dark:border-gray-800">
                  <p className="text-sm font-bold truncate">{user.displayName || user.email}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut size={16} />
                  {t('logout')}
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors"
            >
              {t('login')}
            </Link>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-950 border-b border-pink-100 dark:border-gray-800 py-4 animate-in fade-in slide-in-from-top-4">
          <nav className="flex flex-col gap-4 px-4">
            <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">{t('home')}</Link>
            <Link to="/products" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">{t('products')}</Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium flex items-center gap-2">
                <Settings size={20} />
                {t('admin')}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
