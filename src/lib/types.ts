import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'customer';

export type AppUser = {
  uid: string;
  email: string | null;
  role: UserRole;
  createdAt: Timestamp;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
  createdAt: Timestamp;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export type Cart = {
  userId: string;
  items: CartItem[];
  updatedAt: Timestamp;
};

export type Order = {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: Timestamp;
};
