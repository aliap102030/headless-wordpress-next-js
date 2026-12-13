"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { priceToNumber } from "./wp-api";

const CartContext = createContext(null);
const STORAGE_KEY = "danehland-cart-v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // نادیده بگیر
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // نادیده بگیر
    }
  }, [items, ready]);

  function add(item, quantity = 1) {
    setItems((prev) => {
      const found = prev.find((p) => p.id === item.id);
      if (found) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + quantity } : p
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }

  function remove(id) {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }

  function setQuantity(id, quantity) {
    const q = Math.max(1, Number(quantity) || 1);
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: q } : p))
    );
  }

  function clear() {
    setItems([]);
  }

  const count = useMemo(
    () => items.reduce((sum, p) => sum + p.quantity, 0),
    [items]
  );

  const total = useMemo(
    () => items.reduce((sum, p) => sum + priceToNumber(p.price) * p.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, add, remove, setQuantity, clear, count, total, ready }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
