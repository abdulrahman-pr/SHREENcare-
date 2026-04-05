import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    admin: 'Admin',
    login: 'Login',
    logout: 'Logout',
    newArrivals: 'New Arrivals',
    shopByCategory: 'Shop by Category',
    shopByBrand: 'Shop by Brand',
    addToCart: 'Add to Cart',
    checkout: 'Checkout',
    total: 'Total',
    emptyCart: 'Your cart is empty',
    orderSummary: 'Order Summary',
    shippingInfo: 'Shipping Information',
    fullName: 'Full Name',
    address: 'Address',
    city: 'City',
    phone: 'Phone',
    placeOrder: 'Place Order',
    orders: 'Orders',
    settings: 'Settings',
    save: 'Save',
    all: 'All',
    skincare: 'Skincare',
    makeup: 'Makeup',
    fragrance: 'Fragrance',
    haircare: 'Haircare',
    wishlist: 'Wishlist',
    reviews: 'Reviews',
    rating: 'Rating',
    comment: 'Comment',
    submitReview: 'Submit Review',
    noReviews: 'No reviews yet',
    backToProducts: 'Back to Products',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
  },
  ar: {
    home: 'الرئيسية',
    products: 'المنتجات',
    cart: 'السلة',
    admin: 'المسؤول',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    newArrivals: 'وصل حديثاً',
    shopByCategory: 'تسوق حسب الفئة',
    shopByBrand: 'تسوق حسب العلامة التجارية',
    addToCart: 'أضف إلى السلة',
    checkout: 'الدفع',
    total: 'المجموع',
    emptyCart: 'سلتك فارغة',
    orderSummary: 'ملخص الطلب',
    shippingInfo: 'معلومات الشحن',
    fullName: 'الاسم الكامل',
    address: 'العنوان',
    city: 'المدينة',
    phone: 'رقم الهاتف',
    placeOrder: 'إتمام الطلب',
    orders: 'الطلبات',
    settings: 'الإعدادات',
    save: 'حفظ',
    all: 'الكل',
    skincare: 'العناية بالبشرة',
    makeup: 'المكياج',
    fragrance: 'العطور',
    haircare: 'العناية بالشعر',
    wishlist: 'قائمة الأمنيات',
    reviews: 'التقييمات',
    rating: 'التقييم',
    comment: 'التعليق',
    submitReview: 'إرسال التقييم',
    noReviews: 'لا توجد تقييمات بعد',
    backToProducts: 'العودة للمنتجات',
    inStock: 'متوفر',
    outOfStock: 'نفذت الكمية',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('lang');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: string) => translations[lang][key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isRTL: lang === 'ar' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
