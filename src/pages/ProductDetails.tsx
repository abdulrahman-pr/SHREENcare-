import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Review } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../lib/utils';
import { Star, ShoppingCart, Heart, ArrowLeft, Loader2, User, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProductAndReviews = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const productSnap = await getDoc(doc(db, 'products', id));
        if (productSnap.exists()) {
          const productData = { id: productSnap.id, ...productSnap.data() } as Product;
          setProduct(productData);
          
          const reviewsQuery = query(
            collection(db, 'reviews'),
            where('productId', '==', id),
            orderBy('createdAt', 'desc')
          );
          const reviewsSnap = await getDocs(reviewsQuery);
          setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndReviews();
  }, [id]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id || !newComment.trim()) return;

    setSubmittingReview(true);
    try {
      const reviewData = {
        productId: id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhoto: user.photoURL || '',
        rating: newRating,
        comment: newComment.trim(),
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'reviews'), reviewData);
      setReviews([{ id: docRef.id, ...reviewData, createdAt: { toDate: () => new Date() } } as any, ...reviews]);
      setNewComment('');
      setNewRating(5);
    } catch (error) {
      console.error('Error adding review:', error);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Link to="/products" className="text-primary font-bold flex items-center gap-2">
          <ArrowLeft size={20} /> Back to Products
        </Link>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <Link to="/products" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8 font-bold">
        <ArrowLeft size={20} /> {lang === 'ar' ? 'العودة للمنتجات' : 'Back to Products'}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Image Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square rounded-3xl overflow-hidden bg-pink-50 dark:bg-gray-800 border border-pink-100 dark:border-gray-700"
        >
          <img
            src={product.image}
            alt={lang === 'ar' ? product.name_ar : product.name_en}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          {product.is_new && (
            <div className="absolute top-6 left-6 bg-primary text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-lg">
              {lang === 'ar' ? 'جديد' : 'New'}
            </div>
          )}
        </motion.div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-6"
        >
          <div>
            <p className="text-primary font-black uppercase tracking-widest text-sm mb-2">{product.brand}</p>
            <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
              {lang === 'ar' ? product.name_ar : product.name_en}
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill={i < Math.round(averageRating) ? 'currentColor' : 'none'} />
                ))}
                <span className="text-gray-500 text-sm font-bold ml-2">({reviews.length} {lang === 'ar' ? 'تقييم' : 'reviews'})</span>
              </div>
              <span className="text-gray-300">|</span>
              <span className="text-sm font-bold text-green-500">{product.stock > 0 ? (lang === 'ar' ? 'متوفر' : 'In Stock') : (lang === 'ar' ? 'نفذ' : 'Out of Stock')}</span>
            </div>
          </div>

          <p className="text-3xl font-black pink-gradient-text">
            {formatPrice(product.price, lang)}
          </p>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            {lang === 'ar' ? product.description_ar : product.description_en}
          </p>

          <div className="flex flex-wrap gap-4 mt-4">
            <button
              onClick={() => addToCart(product)}
              disabled={product.stock === 0}
              className="flex-grow md:flex-none px-12 py-4 rounded-full bg-primary text-white font-black flex items-center justify-center gap-3 hover:bg-primary-dark transition-all shadow-xl shadow-pink-200 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={24} />
              {lang === 'ar' ? 'أضف للسلة' : 'Add to Cart'}
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              className={`p-4 rounded-full border-2 transition-all ${
                isInWishlist(product.id)
                  ? 'bg-red-50 border-red-200 text-red-500'
                  : 'border-pink-100 dark:border-gray-800 hover:bg-pink-50 dark:hover:bg-gray-800'
              }`}
            >
              <Heart size={24} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-pink-50 dark:border-gray-800">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{lang === 'ar' ? 'الفئة' : 'Category'}</p>
              <p className="font-bold capitalize">{product.category}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{lang === 'ar' ? 'الماركة' : 'Brand'}</p>
              <p className="font-bold">{product.brand}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-black mb-12 flex items-center gap-4">
          {lang === 'ar' ? 'آراء العملاء' : 'Customer Reviews'}
          <span className="text-sm font-bold bg-pink-50 dark:bg-gray-800 px-4 py-1 rounded-full text-primary">
            {reviews.length}
          </span>
        </h2>

        {/* Add Review Form */}
        {user ? (
          <div className="mb-16 p-8 rounded-3xl bg-pink-50/30 dark:bg-gray-800/30 border border-pink-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6">{lang === 'ar' ? 'أضف تقييمك' : 'Write a Review'}</h3>
            <form onSubmit={handleAddReview} className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-500 uppercase">{lang === 'ar' ? 'التقييم' : 'Rating'}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className={`transition-colors ${star <= newRating ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      <Star size={24} fill={star <= newRating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-500 uppercase">{lang === 'ar' ? 'تعليقك' : 'Your Comment'}</label>
                <textarea
                  required
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={lang === 'ar' ? 'شاركنا رأيك بالمنتج...' : 'Share your thoughts about the product...'}
                  className="w-full px-6 py-4 rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary h-32 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview || !newComment.trim()}
                className="self-end px-8 py-3 rounded-full bg-primary text-white font-bold flex items-center gap-2 hover:bg-primary-dark transition-all disabled:opacity-50"
              >
                {submittingReview ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                {lang === 'ar' ? 'إرسال التقييم' : 'Submit Review'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mb-16 p-8 rounded-3xl bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800 text-center">
            <p className="text-gray-500 font-bold mb-4">
              {lang === 'ar' ? 'يرجى تسجيل الدخول لإضافة تقييم' : 'Please sign in to leave a review'}
            </p>
            <Link to="/auth" className="inline-block px-8 py-3 rounded-full bg-primary text-white font-bold">
              {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
            </Link>
          </div>
        )}

        {/* Reviews List */}
        <div className="flex flex-col gap-8">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 rounded-3xl border border-pink-50 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-pink-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                      {review.userPhoto ? (
                        <img src={review.userPhoto} alt={review.userName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="text-primary" size={24} />
                      )}
                    </div>
                    <div>
                      <p className="font-bold">{review.userName}</p>
                      <p className="text-xs text-gray-400">{new Date(review.createdAt?.toDate()).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {review.comment}
                </p>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 font-bold">
                {lang === 'ar' ? 'لا توجد تقييمات بعد. كن أول من يقيم!' : 'No reviews yet. Be the first to review!'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
