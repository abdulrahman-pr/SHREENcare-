import React, { useEffect, useState } from 'react';
import { collection, query, where, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Settings } from '../types';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, ShoppingBag, Award, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Home: React.FC = () => {
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>();
  const { t, lang } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      // Fetch settings
      const settingsDoc = await getDoc(doc(db, 'settings', 'global'));
      if (settingsDoc.exists()) {
        setSettings(settingsDoc.data() as Settings);
      }

      // Fetch new arrivals
      const q = query(collection(db, 'products'), where('is_new', '==', true), limit(4));
      const snapshot = await getDocs(q);
      setNewArrivals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    };
    fetchData();
  }, []);

  const categories = [
    { id: 'skincare', name: t('skincare'), icon: <Sparkles size={24} />, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400' },
    { id: 'makeup', name: t('makeup'), icon: <ShoppingBag size={24} />, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400' },
    { id: 'fragrance', name: t('fragrance'), icon: <Award size={24} />, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=400' },
    { id: 'haircare', name: t('haircare'), icon: <Heart size={24} />, image: 'https://images.unsplash.com/photo-1527799822344-429dfa8555ce?auto=format&fit=crop&q=80&w=400' },
  ];

  const brands = [
    { name: 'Luxe Beauty', logo: 'LB' },
    { name: 'Glow Up', logo: 'GU' },
    { name: 'Pure Skin', logo: 'PS' },
    { name: 'Velvet Touch', logo: 'VT' },
    { name: 'Radiance', logo: 'RD' },
  ];

  return (
    <div className="flex flex-col gap-16 pb-16">
      <Hero settings={settings} />

      {/* Shop by Category */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">{t('shopByCategory')}</h2>
          <Link to="/products" className="text-primary font-bold flex items-center gap-2 hover:underline">
            {t('all')} <ArrowRight size={18} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="group relative h-48 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
            >
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2">
                <div className="p-3 rounded-full bg-white/20 backdrop-blur-md group-hover:bg-primary transition-colors">
                  {cat.icon}
                </div>
                <span className="font-bold text-lg">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">{t('newArrivals')}</h2>
          <Link to="/products" className="text-primary font-bold flex items-center gap-2 hover:underline">
            {t('all')} <ArrowRight size={18} />
          </Link>
        </div>
        {newArrivals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-pink-50 dark:bg-gray-900 rounded-3xl">
            <p className="text-gray-500">No products found. Add some in the admin panel!</p>
          </div>
        )}
      </section>

      {/* Shop by Brand */}
      <section className="bg-white dark:bg-gray-950 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">{t('shopByBrand')}</h2>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {brands.map((brand) => (
              <div key={brand.name} className="flex flex-col items-center gap-4 group">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-pink-50 dark:bg-gray-900 flex items-center justify-center text-2xl font-black text-primary border-2 border-transparent group-hover:border-primary group-hover:scale-110 transition-all cursor-pointer">
                  {brand.logo}
                </div>
                <span className="font-bold text-gray-600 dark:text-gray-400 group-hover:text-primary transition-colors">{brand.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
