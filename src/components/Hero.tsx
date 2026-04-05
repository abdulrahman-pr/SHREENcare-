import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Settings } from '../types';

interface HeroProps {
  settings?: Settings;
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const { lang, t, isRTL } = useLanguage();

  const title = lang === 'ar' ? settings?.hero_ar_title : settings?.hero_en_title;
  const desc = lang === 'ar' ? settings?.hero_ar_desc : settings?.hero_en_desc;
  const image = lang === 'ar' ? settings?.hero_ar_image : settings?.hero_en_image;

  return (
    <section className="relative overflow-hidden py-12 md:py-24 bg-pink-50/50 dark:bg-gray-900/50">
      <div className="container mx-auto px-4 grid md:grid-cols-2 items-center gap-12">
        <motion.div
          initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100 dark:bg-pink-900/30 text-primary text-sm font-bold w-fit">
            <Sparkles size={16} />
            {t('newArrivals')}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            {title || (lang === 'en' ? 'Discover Your Natural Beauty' : 'اكتشفي جمالك الطبيعي')}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-lg">
            {desc || (lang === 'en' 
              ? 'Premium cosmetics and skincare products designed to make you glow from within.' 
              : 'منتجات تجميل وعناية بالبشرة فاخرة مصممة لتجعلك تتألقين من الداخل.')}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/products"
              className="px-8 py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all flex items-center gap-2 shadow-lg shadow-pink-200 dark:shadow-none"
            >
              {t('products')}
              <ArrowRight size={20} className={isRTL ? "rotate-180" : ""} />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute inset-0 pink-gradient blur-3xl opacity-20 rounded-full" />
          <img
            src={image || "https://images.unsplash.com/photo-1596462502278-27bfdc4033c8?auto=format&fit=crop&q=80&w=800"}
            alt="Hero Cosmetics"
            className="relative z-10 w-full h-[400px] md:h-[500px] object-cover rounded-3xl shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </section>
  );
};
