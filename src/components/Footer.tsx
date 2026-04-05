import React from 'react';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t, isRTL } = useLanguage();

  return (
    <footer className="bg-pink-50 dark:bg-gray-950 pt-16 pb-8 border-t border-pink-100 dark:border-gray-800">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full pink-gradient flex items-center justify-center text-white font-bold text-xl">
              C
            </div>
            <span className="text-xl font-bold pink-gradient-text">Cosmetica</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
            Your ultimate destination for premium beauty products. We believe in natural beauty enhanced by science.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
              <Instagram size={20} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
              <Facebook size={20} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
              <Twitter size={20} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
              <Youtube size={20} />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <h4 className="font-bold text-lg">{t('shopByCategory')}</h4>
          <ul className="flex flex-col gap-3 text-sm text-gray-600 dark:text-gray-400">
            <li><a href="#" className="hover:text-primary transition-colors">{t('skincare')}</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">{t('makeup')}</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">{t('fragrance')}</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">{t('haircare')}</a></li>
          </ul>
        </div>

        <div className="flex flex-col gap-6">
          <h4 className="font-bold text-lg">Quick Links</h4>
          <ul className="flex flex-col gap-3 text-sm text-gray-600 dark:text-gray-400">
            <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Shipping Policy</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Terms & Conditions</a></li>
          </ul>
        </div>

        <div className="flex flex-col gap-6">
          <h4 className="font-bold text-lg">Contact Info</h4>
          <ul className="flex flex-col gap-4 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="text-primary shrink-0" />
              <span>123 Beauty Lane, Glow City, GC 45678</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-primary shrink-0" />
              <span dir="ltr">+1 (234) 567-890</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-primary shrink-0" />
              <span>hello@cosmetica.com</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-16 pt-8 border-t border-pink-100 dark:border-gray-800 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Cosmetica. All rights reserved.</p>
      </div>
    </footer>
  );
};
