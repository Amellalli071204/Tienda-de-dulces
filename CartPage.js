// src/pages/CartPage.js

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import axios from 'axios'; // <-- 1. ASEGÚRATE DE IMPORTAR AXIOS
import './CartPage.css';

const CartPage = () => {
  const { cartItems, removeProductFromCart } = useCart();
  const [loading, setLoading] = useState(false); // <-- 2. ESTADO DE CARGA

  // Calculamos el total
  const total = cartItems.reduce((acc, item) => {
    const price = parseFloat(item.precio) || 0;
    return acc + price * item.quantity;
  }, 0);

  // --- 3. ¡LA FUNCIÓN CLAVE QUE PROBABLEMENTE FALTABA! ---
  const handleCheckout = async () => {
    setLoading(true);
    try {
      // Enviamos el carrito al backend para crear la preferencia
      const response = await axios.post('http://localhost:4000/api/create-payment-preference', {
        cartItems: cartItems
      });

      // Obtenemos la URL de pago (init_point) de la respuesta
      const { init_point } = response.data;

      // Redirigimos al usuario a la página de Mercado Pago
      window.location.href = init_point;

    } catch (error) {
      console.error('Error al procesar el pago:', error); // <-- ESTO DEBERÍA APARECER EN CONSOLA SI ALGO FALLA
      alert('Error al iniciar el proceso de pago. Intenta de nuevo.');
      setLoading(false);
    }
  };

  return (
    <div className="cart-container">
      <h1>Mi Bolsa 🛍️</h1>
      {cartItems.length === 0 ? (
        <p>Tu bolsa está vacía. ¡Añade unos dulces!</p>
      ) : (
        <>
          <div className="cart-items-list">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.imagen_url} alt={item.nombre} className="cart-item-image" />
                <div className="cart-item-details">
                  <h3>{item.nombre}</h3>
                  <p>Cantidad: {item.quantity}</p>
                  <p>Precio: ${(parseFloat(item.precio) || 0).toFixed(2)}</p>
                </div>
                <div className="cart-item-price">
                  <p>Subtotal: ${(parseFloat(item.precio) * item.quantity).toFixed(2)}</p>
                </div>
                <div className="cart-item-actions">
                  <button 
                    className="btn-remove-item"
                    onClick={() => removeProductFromCart(item.id)}
                  >
                    X
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <h2>Resumen de la compra</h2>
            <h3>Total: ${total.toFixed(2)}</h3>
            
            {/* --- 4. CONECTAMOS EL BOTÓN AL onClick --- */}
            <button 
              className="btn-checkout" 
              onClick={handleCheckout} 
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Proceder al Pago'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;