import React from 'react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../lib/utils';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export const CartPage: React.FC = () => {
  const { items, updateQuantity, removeFromCart, total, itemCount } = useCart();
  const { t, lang, isRTL } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center flex flex-col items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-pink-50 dark:bg-gray-900 flex items-center justify-center text-primary">
          <ShoppingBag size={48} />
        </div>
        <h1 className="text-3xl font-bold">{t('emptyCart')}</h1>
        <p className="text-gray-500 max-w-md">Looks like you haven't added anything to your cart yet. Explore our products and find something you love!</p>
        <Link
          to="/products"
          className="px-8 py-3 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all"
        >
          {t('products')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-12">{t('cart')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-6">
          {items.map((item) => (
            <motion.div
              layout
              key={item.id}
              className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-2xl border border-pink-50 dark:border-gray-800 shadow-sm"
            >
              <img
                src={item.image}
                alt={lang === 'ar' ? item.name_ar : item.name_en}
                className="w-24 h-24 object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
              <div className="flex-grow flex flex-col gap-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.brand}</span>
                <h3 className="font-bold">{lang === 'ar' ? item.name_ar : item.name_en}</h3>
                <span className="text-primary font-bold">{formatPrice(item.price, lang)}</span>
              </div>
              <div className="flex items-center gap-3 bg-pink-50 dark:bg-gray-800 rounded-full px-3 py-1">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="p-1 hover:text-primary transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="font-bold w-6 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="p-1 hover:text-primary transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col gap-6">
          <div className="p-6 bg-white dark:bg-gray-900 rounded-3xl border border-pink-50 dark:border-gray-800 shadow-lg sticky top-24">
            <h2 className="text-xl font-bold mb-6">{t('orderSummary')}</h2>
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex justify-between text-gray-500">
                <span>Items ({itemCount})</span>
                <span>{formatPrice(total, lang)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span className="text-green-500">Free</span>
              </div>
              <div className="h-px bg-pink-50 dark:bg-gray-800" />
              <div className="flex justify-between text-xl font-bold">
                <span>{t('total')}</span>
                <span className="pink-gradient-text">{formatPrice(total, lang)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-200 dark:shadow-none"
            >
              {t('checkout')}
              <ArrowRight size={20} className={isRTL ? "rotate-180" : ""} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
