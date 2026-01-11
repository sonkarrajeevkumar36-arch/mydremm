"use client";

import React, { createContext, useState, useEffect, useCallback, ReactNode } from "react";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Cart, CartItem, Product } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";
import { CartSheet } from "@/components/cart/CartSheet";

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  isCartOpen: boolean;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleCart: () => void;
  checkout: () => Promise<void>;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (user) {
      setLoading(true);
      const cartRef = doc(db, "carts", user.uid);
      const cartSnap = await getDoc(cartRef);
      if (cartSnap.exists()) {
        setCart(cartSnap.data() as Cart);
      } else {
        const newCart: Cart = { userId: user.uid, items: [], updatedAt: new Date() as any };
        setCart(newCart);
      }
      setLoading(false);
    } else {
      setCart(null);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [user, authLoading, fetchCart]);
  
  const toggleCart = () => setIsCartOpen(prev => !prev);

  const addToCart = async (product: Product, quantity: number = 1) => {
    if (!user || !cart) return;

    const existingItem = cart.items.find(item => item.productId === product.id);
    let newItems: CartItem[];

    if (existingItem) {
      newItems = cart.items.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newItems = [...cart.items, {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
      }];
    }
    
    const updatedCart = { ...cart, items: newItems, updatedAt: new Date() as any };
    setCart(updatedCart);
    
    const cartRef = doc(db, "carts", user.uid);
    await setDoc(cartRef, updatedCart);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user || !cart) return;

    let newItems: CartItem[];
    if (quantity > 0) {
        newItems = cart.items.map(item => 
            item.productId === productId ? { ...item, quantity } : item
        );
    } else {
        newItems = cart.items.filter(item => item.productId !== productId);
    }
    
    const updatedCart = { ...cart, items: newItems, updatedAt: new Date() as any };
    setCart(updatedCart);

    const cartRef = doc(db, "carts", user.uid);
    await setDoc(cartRef, updatedCart);
  };
  
  const removeFromCart = async (productId: string) => {
    await updateQuantity(productId, 0);
  };

  const clearCart = async () => {
    if (!user) return;
    const newCart: Cart = { userId: user.uid, items: [], updatedAt: new Date() as any };
    setCart(newCart);
    const cartRef = doc(db, "carts", user.uid);
    await setDoc(cartRef, newCart);
  };
  
  const checkout = async () => {
    // This function will be handled by a server action for security
    // But we can clear the client-side cart here after the action is successful
    console.log("Checkout process initiated...");
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeFromCart, clearCart, isCartOpen, toggleCart, checkout }}>
      {children}
      <CartSheet />
    </CartContext.Provider>
  );
};
