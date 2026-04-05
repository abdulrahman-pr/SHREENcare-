import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const WishlistPage: React.FC = () => {
  const { wishlist } = useWishlist();
  const { lang, t } = useLanguage();

  if (wishlist.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-full bg-pink-50 dark:bg-gray-800 flex items-center justify-center text-primary mb-8"
        >
          <Heart size={48} />
        </motion.div>
        <h2 className="text-4xl font-black mb-4">
          {lang === 'ar' ? 'قائمة الأمنيات فارغة' : 'Your Wishlist is Empty'}
        </h2>
        <p className="text-gray-500 max-w-md mb-8 text-lg font-bold">
          {lang === 'ar' 
            ? 'احفظ منتجاتك المفضلة هنا لتعود إليها لاحقاً وتتسوقها بكل سهولة.' 
            : 'Save your favorite items here to come back to them later and shop with ease.'}
        </p>
        <Link
          to="/products"
          className="px-12 py-4 rounded-full bg-primary text-white font-black flex items-center gap-3 hover:bg-primary-dark transition-all shadow-xl shadow-pink-200 dark:shadow-none"
        >
          <ShoppingBag size={24} />
          {lang === 'ar' ? 'ابدأ التسوق' : 'Start Shopping'}
          <ArrowRight className={lang === 'ar' ? 'rotate-180' : ''} size={24} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black mb-4">
            {lang === 'ar' ? 'قائمة الأمنيات' : 'My Wishlist'}
          </h1>
          <p className="text-gray-500 font-bold text-lg">
            {lang === 'ar' 
              ? `لديك ${wishlist.length} منتجات في قائمتك` 
              : `You have ${wishlist.length} items in your wishlist`}
          </p>
        </div>
      </div>

      <motion.div 
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
      >
        <AnimatePresence mode="popLayout">
          {wishlist.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
