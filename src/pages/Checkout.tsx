import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../lib/utils';
import { CheckCircle, Loader2, CreditCard, Truck, Eye, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type CheckoutStep = 'shipping' | 'payment' | 'review';

export const Checkout: React.FC = () => {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const { t, lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [step, setStep] = useState<CheckoutStep>('shipping');

  const [formData, setFormData] = useState({
    fullName: user?.displayName || '',
    address: '',
    city: '',
    phone: '',
  });

  const [paymentData, setPaymentData] = useState({
    cardNumber: '**** **** **** 4242',
    expiry: '12/26',
    cvv: '***',
    cardHolder: user?.displayName || '',
  });

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        userEmail: user.email,
        items,
        total,
        status: 'pending',
        createdAt: serverTimestamp(),
        shippingInfo: formData,
        paymentInfo: {
          method: 'Credit Card',
          lastFour: '4242',
        },
      });
      setSuccess(true);
      clearCart();
      setTimeout(() => navigate('/'), 3000);
    } catch (error) {
      console.error('Error placing order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-24 text-center flex flex-col items-center gap-6">
        <CheckCircle size={80} className="text-green-500 animate-bounce" />
        <h1 className="text-4xl font-bold">Order Placed Successfully!</h1>
        <p className="text-gray-500">Thank you for your purchase. We'll process your order soon.</p>
        <p className="text-sm text-gray-400">Redirecting to home...</p>
      </div>
    );
  }

  const steps = [
    { id: 'shipping', label: t('shippingInfo'), icon: <Truck size={18} /> },
    { id: 'payment', label: 'Payment', icon: <CreditCard size={18} /> },
    { id: 'review', label: 'Review', icon: <Eye size={18} /> },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-12">{t('checkout')}</h1>

      {/* Progress Bar */}
      <div className="flex items-center justify-center mb-12 max-w-2xl mx-auto">
        {steps.map((s, index) => (
          <React.Fragment key={s.id}>
            <div className="flex flex-col items-center gap-2 relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                step === s.id ? 'bg-primary text-white shadow-lg shadow-pink-200' : 
                steps.findIndex(x => x.id === step) > index ? 'bg-green-500 text-white' : 'bg-pink-50 dark:bg-gray-800 text-gray-400'
              }`}>
                {steps.findIndex(x => x.id === step) > index ? <CheckCircle size={20} /> : s.icon}
              </div>
              <span className={`text-xs font-bold ${step === s.id ? 'text-primary' : 'text-gray-400'}`}>{s.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-grow h-1 bg-pink-50 dark:bg-gray-800 mx-4 -mt-6 relative">
                <div className={`absolute inset-0 bg-primary transition-all duration-500 ${
                  steps.findIndex(x => x.id === step) > index ? 'w-full' : 'w-0'
                }`} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-pink-50 dark:border-gray-800 shadow-lg min-h-[400px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 'shipping' && (
              <motion.div
                key="shipping"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6 flex-grow"
              >
                <h2 className="text-2xl font-bold mb-2">{t('shippingInfo')}</h2>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-gray-500">{t('fullName')}</label>
                    <input
                      required
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="px-4 py-3 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-gray-500">{t('address')}</label>
                    <input
                      required
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="px-4 py-3 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-gray-500">{t('city')}</label>
                      <input
                        required
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="px-4 py-3 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-gray-500">{t('phone')}</label>
                      <input
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="px-4 py-3 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-auto pt-8">
                  <button
                    onClick={() => setStep('payment')}
                    disabled={!formData.fullName || !formData.address || !formData.city || !formData.phone}
                    className="w-full py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-200 disabled:opacity-50"
                  >
                    Continue to Payment
                    <ArrowRight size={20} className={isRTL ? "rotate-180" : ""} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6 flex-grow"
              >
                <h2 className="text-2xl font-bold mb-2">Payment Details</h2>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-950 text-white shadow-xl mb-4">
                  <div className="flex justify-between items-start mb-12">
                    <CreditCard size={32} />
                    <span className="text-xl font-bold italic">VISA</span>
                  </div>
                  <div className="text-xl font-mono tracking-widest mb-6">{paymentData.cardNumber}</div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] uppercase opacity-50">Card Holder</p>
                      <p className="font-bold">{paymentData.cardHolder}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase opacity-50">Expires</p>
                      <p className="font-bold">{paymentData.expiry}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-gray-500 italic">This is a mocked payment step for demonstration purposes.</p>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-gray-500">Card Holder Name</label>
                    <input
                      type="text"
                      value={paymentData.cardHolder}
                      onChange={(e) => setPaymentData({ ...paymentData, cardHolder: e.target.value })}
                      className="px-4 py-3 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="mt-auto pt-8 flex gap-4">
                  <button
                    onClick={() => setStep('shipping')}
                    className="flex-grow py-4 rounded-full border-2 border-pink-100 dark:border-gray-800 font-bold hover:bg-pink-50 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                  >
                    <ArrowLeft size={20} className={isRTL ? "rotate-180" : ""} />
                    Back
                  </button>
                  <button
                    onClick={() => setStep('review')}
                    className="flex-[2] py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-200"
                  >
                    Review Order
                    <ArrowRight size={20} className={isRTL ? "rotate-180" : ""} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6 flex-grow"
              >
                <h2 className="text-2xl font-bold mb-2">Review Your Order</h2>
                <div className="flex flex-col gap-6">
                  <div className="p-4 rounded-2xl bg-pink-50/50 dark:bg-gray-800/50 border border-pink-100 dark:border-gray-800">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                      <Truck size={16} className="text-primary" />
                      Shipping to
                    </h3>
                    <p className="text-sm">{formData.fullName}</p>
                    <p className="text-sm text-gray-500">{formData.address}, {formData.city}</p>
                    <p className="text-sm text-gray-500">{formData.phone}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-pink-50/50 dark:bg-gray-800/50 border border-pink-100 dark:border-gray-800">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                      <CreditCard size={16} className="text-primary" />
                      Payment Method
                    </h3>
                    <p className="text-sm">Visa ending in 4242</p>
                  </div>
                </div>
                <div className="mt-auto pt-8 flex gap-4">
                  <button
                    onClick={() => setStep('payment')}
                    className="flex-grow py-4 rounded-full border-2 border-pink-100 dark:border-gray-800 font-bold hover:bg-pink-50 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                  >
                    <ArrowLeft size={20} className={isRTL ? "rotate-180" : ""} />
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-[2] py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-200 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : 'Place Order'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-6">
          <div className="p-8 bg-pink-50 dark:bg-gray-900 rounded-3xl border border-pink-100 dark:border-gray-800">
            <h2 className="text-2xl font-bold mb-8">{t('orderSummary')}</h2>
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold">
                      {item.quantity}
                    </span>
                    <span className="font-medium">{lang === 'ar' ? item.name_ar : item.name_en}</span>
                  </div>
                  <span className="font-bold">{formatPrice(item.price * item.quantity, lang)}</span>
                </div>
              ))}
              <div className="h-px bg-pink-200 dark:bg-gray-800 my-4" />
              <div className="flex justify-between text-2xl font-bold">
                <span>{t('total')}</span>
                <span className="pink-gradient-text">{formatPrice(total, lang)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
