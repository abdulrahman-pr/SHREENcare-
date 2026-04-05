export interface User {
  uid: string;
  email: string;
  role: 'admin' | 'user';
  displayName?: string;
  photoURL?: string;
}

export interface Product {
  id: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  category: string;
  brand: string;
  image: string;
  is_new: boolean;
  stock: number;
  averageRating?: number;
  reviewCount?: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userEmail?: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: any;
  shippingInfo: {
    fullName: string;
    address: string;
    city: string;
    phone: string;
  };
  paymentInfo?: {
    method: string;
    lastFour: string;
  };
}

export interface Settings {
  logo_url: string;
  hero_en_title: string;
  hero_ar_title: string;
  hero_en_desc: string;
  hero_ar_desc: string;
  hero_en_image: string;
  hero_ar_image: string;
}
