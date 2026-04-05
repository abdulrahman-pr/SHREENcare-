import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Review } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingCart, Star, Heart, Eye, Plus } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [avgRating, setAvgRating] = useState<number>(0);
  const [reviewCount, setReviewCount] = useState<number>(0);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(collection(db, 'reviews'), where('productId', '==', product.id));
        const snap = await getDocs(q);
        const reviews = snap.docs.map(doc => doc.data() as Review);
        if (reviews.length > 0) {
          const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
          setAvgRating(avg);
          setReviewCount(reviews.length);
        }
      } catch (error) {
        console.error('Error fetching reviews for card:', error);
      }
    };
    fetchReviews();
  }, [product.id]);

  const name = lang === 'ar' ? product.name_ar : product.name_en;

  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="group relative bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-pink-50 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:shadow-pink-100 dark:hover:shadow-none transition-all duration-500 flex flex-col h-full"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-pink-50 dark:bg-gray-800">
        <img
          src={product.image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.is_new && (
            <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
              {lang === 'ar' ? 'جديد' : 'New'}
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="bg-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
              {lang === 'ar' ? 'كمية محدودة' : 'Low Stock'}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          className={`absolute top-4 right-4 p-3 rounded-full shadow-lg transition-all duration-300 ${
            isInWishlist(product.id)
              ? 'bg-primary text-white scale-110'
              : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md text-gray-400 hover:text-primary hover:scale-110'
          }`}
        >
          <Heart size={18} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
        </button>

        {/* Hover Actions */}
        <div className="absolute inset-x-4 bottom-4 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 flex gap-2">
          <Link
            to={`/product/${product.id}`}
            className="flex-grow bg-white/90 dark:bg-gray-900/90 backdrop-blur-md text-gray-900 dark:text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-xl"
          >
            <Eye size={18} />
            {lang === 'ar' ? 'عرض' : 'View'}
          </Link>
          <button
            onClick={() => addToCart(product)}
            className="bg-primary text-white p-3 rounded-2xl hover:bg-primary-dark transition-colors shadow-xl shadow-pink-200 dark:shadow-none"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Content */}
      <Link to={`/product/${product.id}`} className="flex flex-col flex-grow p-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-black text-primary uppercase tracking-widest">{product.brand}</p>
          <div className="flex items-center gap-1 text-yellow-400">
            <Star size={12} fill="currentColor" />
            <span className="text-[10px] font-bold text-gray-500">{avgRating > 0 ? avgRating.toFixed(1) : '5.0'}</span>
          </div>
        </div>
        
        <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
          {name}
        </h3>
        
        <p className="text-xs text-gray-400 mb-4 line-clamp-2 flex-grow">
          {lang === 'ar' ? product.description_ar : product.description_en}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-black pink-gradient-text">
            {formatPrice(product.price, lang)}
          </span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {product.category}
          </span>
        </div>
      </Link>
    </motion.div>
  );
};
