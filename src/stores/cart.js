import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    restaurantId: null,
    specialInstructions: ''
  }),

  getters: {
    totalItems: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: (state) => state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    tax: (state) => state.subtotal * 0.1,
    deliveryFee: (state) => state.subtotal > 0 ? 5.99 : 0,
    total: (state) => state.subtotal + state.tax + state.deliveryFee
  },

  actions: {
    addToCart(item) {
      const existingItem = this.items.find(i => i.itemId === item.itemId);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        this.items.push({
          ...item,
          quantity: 1
        });
      }
      this.saveCart();
    },

    removeFromCart(itemId) {
      const index = this.items.findIndex(i => i.itemId === itemId);
      if (index > -1) {
        this.items.splice(index, 1);
        this.saveCart();
      }
    },

    updateQuantity(itemId, quantity) {
      const item = this.items.find(i => i.itemId === itemId);
      if (item) {
        item.quantity = quantity;
        if (item.quantity <= 0) {
          this.removeFromCart(itemId);
        } else {
          this.saveCart();
        }
      }
    },

    clearCart() {
      this.items = [];
      this.specialInstructions = '';
      localStorage.removeItem('cart');
    },

    saveCart() {
      localStorage.setItem('cart', JSON.stringify({
        items: this.items,
        specialInstructions: this.specialInstructions
      }));
    },

    loadCart() {
      const saved = localStorage.getItem('cart');
      if (saved) {
        try {
          const cart = JSON.parse(saved);
          this.items = cart.items || [];
          this.specialInstructions = cart.specialInstructions || '';
        } catch (e) {
          console.error('Error loading cart:', e);
        }
      }
    }
  }
});