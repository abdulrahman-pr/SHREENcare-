import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Order, Settings } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../lib/utils';
import { Plus, Edit2, Trash2, Package, Settings as SettingsIcon, ShoppingBag, LayoutDashboard, Loader2, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'settings'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<Settings>({
    logo_url: '',
    hero_en_title: '',
    hero_ar_title: '',
    hero_en_desc: '',
    hero_ar_desc: '',
    hero_en_image: '',
    hero_ar_image: '',
  });
  const [loading, setLoading] = useState(true);
  const [isEditingProduct, setIsEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const { t, lang } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [productsSnap, ordersSnap, settingsSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'))),
        getDoc(doc(db, 'settings', 'global')),
      ]);

      setProducts(productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setOrders(ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      if (settingsSnap.exists()) {
        setSettings(settingsSnap.data() as Settings);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSaveSettings = async () => {
    setLoading(true);
    await setDoc(doc(db, 'settings', 'global'), settings);
    setLoading(false);
  };

  const handleSaveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData = {
      name_en: formData.get('name_en') as string,
      name_ar: formData.get('name_ar') as string,
      description_en: formData.get('description_en') as string,
      description_ar: formData.get('description_ar') as string,
      price: Number(formData.get('price')),
      category: formData.get('category') as string,
      brand: formData.get('brand') as string,
      image: formData.get('image') as string,
      is_new: formData.get('is_new') === 'on',
      stock: Number(formData.get('stock')),
    };

    if (isEditingProduct) {
      await updateDoc(doc(db, 'products', isEditingProduct.id), productData);
      setProducts(products.map(p => p.id === isEditingProduct.id ? { ...p, ...productData } : p));
    } else {
      const docRef = await addDoc(collection(db, 'products'), productData);
      setProducts([...products, { id: docRef.id, ...productData } as Product]);
    }
    setIsAddingProduct(false);
    setIsEditingProduct(null);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteDoc(doc(db, 'products', id));
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    await updateDoc(doc(db, 'orders', orderId), { status });
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  if (loading && activeTab === 'dashboard') {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar */}
        <aside className="lg:w-64 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'dashboard' ? 'bg-primary text-white shadow-lg' : 'hover:bg-pink-50 dark:hover:bg-gray-800'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'products' ? 'bg-primary text-white shadow-lg' : 'hover:bg-pink-50 dark:hover:bg-gray-800'}`}
          >
            <ShoppingBag size={20} /> Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'orders' ? 'bg-primary text-white shadow-lg' : 'hover:bg-pink-50 dark:hover:bg-gray-800'}`}
          >
            <Package size={20} /> Orders
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'settings' ? 'bg-primary text-white shadow-lg' : 'hover:bg-pink-50 dark:hover:bg-gray-800'}`}
          >
            <SettingsIcon size={20} /> Settings
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-grow bg-white dark:bg-gray-900 rounded-3xl p-8 border border-pink-50 dark:border-gray-800 shadow-sm min-h-[60vh]">
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold">Admin Dashboard</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-pink-50 dark:bg-gray-800 border border-pink-100 dark:border-gray-700">
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Total Revenue</p>
                  <p className="text-3xl font-black pink-gradient-text">{formatPrice(orders.reduce((sum, o) => sum + o.total, 0), lang)}</p>
                </div>
                <div className="p-6 rounded-2xl bg-pink-50 dark:bg-gray-800 border border-pink-100 dark:border-gray-700">
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Total Orders</p>
                  <p className="text-3xl font-black text-primary">{orders.length}</p>
                </div>
                <div className="p-6 rounded-2xl bg-pink-50 dark:bg-gray-800 border border-pink-100 dark:border-gray-700">
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Total Products</p>
                  <p className="text-3xl font-black text-primary">{products.length}</p>
                </div>
              </div>
              
              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Recent Orders</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-pink-50 dark:border-gray-800">
                        <th className="py-4 px-4">Order ID</th>
                        <th className="py-4 px-4">Customer</th>
                        <th className="py-4 px-4">Total</th>
                        <th className="py-4 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map(order => (
                        <tr key={order.id} className="border-b border-pink-50 dark:border-gray-800 hover:bg-pink-50/50 dark:hover:bg-gray-800/50 transition-colors">
                          <td className="py-4 px-4 font-mono text-xs">{order.id}</td>
                          <td className="py-4 px-4">{order.shippingInfo.fullName}</td>
                          <td className="py-4 px-4 font-bold">{formatPrice(order.total, lang)}</td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-600' :
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Manage Products</h2>
                <button
                  onClick={() => setIsAddingProduct(true)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all shadow-lg shadow-pink-200"
                >
                  <Plus size={20} /> Add Product
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map(product => (
                  <div key={product.id} className="flex items-center gap-4 p-4 rounded-2xl border border-pink-50 dark:border-gray-800 bg-pink-50/30 dark:bg-gray-800/30">
                    <img src={product.image} alt={product.name_en} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-grow">
                      <h4 className="font-bold text-sm line-clamp-1">{product.name_en}</h4>
                      <p className="text-primary font-bold text-sm">{formatPrice(product.price, 'en')}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={() => setIsEditingProduct(product)} className="p-2 rounded-full bg-white dark:bg-gray-900 text-blue-500 hover:bg-blue-50 transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDeleteProduct(product.id)} className="p-2 rounded-full bg-white dark:bg-gray-900 text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <AnimatePresence>
                {(isAddingProduct || isEditingProduct) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                  >
                    <motion.div
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="bg-white dark:bg-gray-950 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
                    >
                      <h3 className="text-2xl font-bold mb-6">{isEditingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                      <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Name (EN)</label>
                          <input required name="name_en" defaultValue={isEditingProduct?.name_en} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Name (AR)</label>
                          <input required name="name_ar" defaultValue={isEditingProduct?.name_ar} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" dir="rtl" />
                        </div>
                        <div className="flex flex-col gap-2 md:col-span-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Description (EN)</label>
                          <textarea name="description_en" defaultValue={isEditingProduct?.description_en} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary h-24" />
                        </div>
                        <div className="flex flex-col gap-2 md:col-span-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Description (AR)</label>
                          <textarea name="description_ar" defaultValue={isEditingProduct?.description_ar} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary h-24" dir="rtl" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Price</label>
                          <input required type="number" step="0.01" name="price" defaultValue={isEditingProduct?.price} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Stock</label>
                          <input required type="number" name="stock" defaultValue={isEditingProduct?.stock} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                          <select name="category" defaultValue={isEditingProduct?.category || 'skincare'} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="skincare">Skincare</option>
                            <option value="makeup">Makeup</option>
                            <option value="fragrance">Fragrance</option>
                            <option value="haircare">Haircare</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Brand</label>
                          <input required name="brand" defaultValue={isEditingProduct?.brand} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="flex flex-col gap-2 md:col-span-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Image URL</label>
                          <input required name="image" defaultValue={isEditingProduct?.image} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-pink-50/50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" name="is_new" defaultChecked={isEditingProduct?.is_new} className="w-5 h-5 accent-primary" />
                          <label className="text-sm font-bold">Mark as New Arrival</label>
                        </div>
                        <div className="flex gap-4 md:col-span-2 mt-4">
                          <button type="submit" className="flex-grow py-4 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all">
                            Save Product
                          </button>
                          <button type="button" onClick={() => { setIsAddingProduct(false); setIsEditingProduct(null); }} className="px-8 py-4 rounded-full bg-gray-100 dark:bg-gray-800 font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                            Cancel
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold">Customer Orders</h2>
              <div className="flex flex-col gap-6">
                {orders.map(order => (
                  <div key={order.id} className="p-6 rounded-3xl border border-pink-50 dark:border-gray-800 bg-pink-50/20 dark:bg-gray-800/20">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div>
                        <p className="text-xs text-gray-500 font-mono">Order #{order.id}</p>
                        <p className="text-sm font-bold">{new Date(order.createdAt?.toDate()).toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                          className="px-4 py-2 rounded-full border border-pink-100 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <span className="text-xl font-black pink-gradient-text">{formatPrice(order.total, lang)}</span>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Customer Info</p>
                        <p className="font-bold">{order.shippingInfo.fullName}</p>
                        <p className="text-sm text-gray-500">{order.userEmail}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{order.shippingInfo.phone}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Shipping & Payment</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{order.shippingInfo.address}, {order.shippingInfo.city}</p>
                        {order.paymentInfo && (
                          <p className="text-sm font-medium text-primary mt-2">
                            {order.paymentInfo.method} (**** {order.paymentInfo.lastFour})
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Items</p>
                        <div className="flex flex-col gap-2">
                          {order.items.map(item => (
                            <div key={item.id} className="flex justify-between text-sm">
                              <span>{item.quantity}x {lang === 'ar' ? item.name_ar : item.name_en}</span>
                              <span className="font-bold">{formatPrice(item.price * item.quantity, lang)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Website Settings</h2>
                <button
                  onClick={handleSaveSettings}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-primary text-white font-bold hover:bg-primary-dark transition-all shadow-lg shadow-pink-200"
                >
                  <Save size={20} /> Save Settings
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-6 p-6 rounded-3xl bg-pink-50/50 dark:bg-gray-800/50 border border-pink-100 dark:border-gray-700">
                  <h3 className="font-bold text-lg border-b border-pink-100 dark:border-gray-700 pb-2">English Content</h3>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Title (EN)</label>
                    <input value={settings.hero_en_title} onChange={e => setSettings({ ...settings, hero_en_title: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Description (EN)</label>
                    <textarea value={settings.hero_en_desc} onChange={e => setSettings({ ...settings, hero_en_desc: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary h-24" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Image URL (EN)</label>
                    <input value={settings.hero_en_image} onChange={e => setSettings({ ...settings, hero_en_image: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>

                <div className="flex flex-col gap-6 p-6 rounded-3xl bg-pink-50/50 dark:bg-gray-800/50 border border-pink-100 dark:border-gray-700">
                  <h3 className="font-bold text-lg border-b border-pink-100 dark:border-gray-700 pb-2">Arabic Content</h3>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Title (AR)</label>
                    <input value={settings.hero_ar_title} onChange={e => setSettings({ ...settings, hero_ar_title: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" dir="rtl" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Description (AR)</label>
                    <textarea value={settings.hero_ar_desc} onChange={e => setSettings({ ...settings, hero_ar_desc: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary h-24" dir="rtl" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hero Image URL (AR)</label>
                    <input value={settings.hero_ar_image} onChange={e => setSettings({ ...settings, hero_ar_image: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Logo URL</label>
                  <input value={settings.logo_url} onChange={e => setSettings({ ...settings, logo_url: e.target.value })} className="px-4 py-2 rounded-xl border border-pink-100 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
