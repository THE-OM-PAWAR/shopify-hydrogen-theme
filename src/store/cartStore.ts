import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ShopifyCart, ShopifyCartLine } from '../types/shopify';
import { shopifyFetch } from '../lib/shopify';
import { CREATE_CART, ADD_TO_CART, UPDATE_CART, REMOVE_FROM_CART, GET_CART } from '../lib/queries';
import type { CreateCartResponse, CartMutationResponse, CartResponse } from '../types/shopify';

interface CartState {
  cart: ShopifyCart | null;
  isLoading: boolean;
  error: string | null;
  isOpen: boolean;
}

interface CartActions {
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  createCart: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  updateCartLine: (lineId: string, quantity: number) => Promise<void>;
  removeFromCart: (lineId: string) => Promise<void>;
  fetchCart: () => Promise<void>;
  clearError: () => void;
}

type CartStore = CartState & CartActions;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: null,
      isLoading: false,
      error: null,
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      createCart: async () => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await shopifyFetch<CreateCartResponse>({
            query: CREATE_CART,
            variables: { input: {} },
          });

          if (response.cartCreate.userErrors.length > 0) {
            throw new Error(response.cartCreate.userErrors[0].message);
          }

          set({ cart: response.cartCreate.cart, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to create cart',
            isLoading: false 
          });
        }
      },

      addToCart: async (variantId: string, quantity = 1) => {
        try {
          set({ isLoading: true, error: null });
          
          let { cart } = get();
          
          // Create cart if it doesn't exist
          if (!cart) {
            await get().createCart();
            cart = get().cart;
          }

          if (!cart) {
            throw new Error('Failed to create cart');
          }

          const response = await shopifyFetch<CartMutationResponse>({
            query: ADD_TO_CART,
            variables: {
              cartId: cart.id,
              lines: [{ merchandiseId: variantId, quantity }],
            },
          });

          if (response.cartLinesAdd?.userErrors.length) {
            throw new Error(response.cartLinesAdd.userErrors[0].message);
          }

          set({ 
            cart: response.cartLinesAdd?.cart || null, 
            isLoading: false,
            isOpen: true 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to add item to cart',
            isLoading: false 
          });
        }
      },

      updateCartLine: async (lineId: string, quantity: number) => {
        try {
          set({ isLoading: true, error: null });
          
          const { cart } = get();
          if (!cart) throw new Error('No cart found');

          const response = await shopifyFetch<CartMutationResponse>({
            query: UPDATE_CART,
            variables: {
              cartId: cart.id,
              lines: [{ id: lineId, quantity }],
            },
          });

          if (response.cartLinesUpdate?.userErrors.length) {
            throw new Error(response.cartLinesUpdate.userErrors[0].message);
          }

          set({ cart: response.cartLinesUpdate?.cart || null, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to update cart',
            isLoading: false 
          });
        }
      },

      removeFromCart: async (lineId: string) => {
        try {
          set({ isLoading: true, error: null });
          
          const { cart } = get();
          if (!cart) throw new Error('No cart found');

          const response = await shopifyFetch<CartMutationResponse>({
            query: REMOVE_FROM_CART,
            variables: {
              cartId: cart.id,
              lineIds: [lineId],
            },
          });

          if (response.cartLinesRemove?.userErrors.length) {
            throw new Error(response.cartLinesRemove.userErrors[0].message);
          }

          set({ cart: response.cartLinesRemove?.cart || null, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to remove item from cart',
            isLoading: false 
          });
        }
      },

      fetchCart: async () => {
        try {
          const { cart } = get();
          if (!cart) return;

          set({ isLoading: true, error: null });

          const response = await shopifyFetch<CartResponse>({
            query: GET_CART,
            variables: { id: cart.id },
          });

          set({ cart: response.cart, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to fetch cart',
            isLoading: false 
          });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'shopify-cart',
      partialize: (state) => ({ cart: state.cart }),
    }
  )
);