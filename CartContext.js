// src/context/CartContext.js

import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // --- Función para añadir un producto (esta ya la tenías) ---
  const addProductToCart = (product) => {
    setCartItems((prevItems) => {
      const itemExists = prevItems.find((item) => item.id === product.id);
      if (itemExists) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
    console.log('Producto añadido:', product);
  };

  // --- ¡NUEVA FUNCIÓN PARA ELIMINAR UN PRODUCTO! ---
  const removeProductFromCart = (productId) => {
    setCartItems((prevItems) => {
      // Filtramos el array, devolviendo solo los items que NO tengan el id del producto a eliminar
      return prevItems.filter((item) => item.id !== productId);
    });
    console.log('Producto eliminado:', productId);
  };

  // 4. Pasamos los productos y las funciones
  const value = {
    cartItems,
    addProductToCart,
    removeProductFromCart, // <-- AÑADIMOS LA NUEVA FUNCIÓN AQUÍ
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};