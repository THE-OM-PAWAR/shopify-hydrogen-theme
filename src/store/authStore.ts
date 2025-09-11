import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  addresses: Address[];
  orders: Order[];
}

export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: 'cod' | 'online';
  total: number;
  items: OrderItem[];
  shippingAddress: Address;
}

export interface OrderItem {
  id: string;
  title: string;
  variant: string;
  quantity: number;
  price: number;
  image?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Omit<User, 'id' | 'addresses' | 'orders'>) => Promise<void>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (addressId: string, address: Partial<Address>) => void;
  deleteAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'date'>) => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });
          
          // Simulate API call - replace with actual authentication
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock user data - replace with actual API response
          const user: User = {
            id: '1',
            email,
            firstName: 'John',
            lastName: 'Doe',
            phone: '+1234567890',
            addresses: [],
            orders: []
          };

          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Login failed',
            isLoading: false 
          });
        }
      },

      register: async (userData) => {
        try {
          set({ isLoading: true, error: null });
          
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const user: User = {
            id: Date.now().toString(),
            ...userData,
            addresses: [],
            orders: []
          };

          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Registration failed',
            isLoading: false 
          });
        }
      },

      logout: () => {
        set({ 
          user: null, 
          isAuthenticated: false, 
          error: null 
        });
      },

      updateProfile: async (userData) => {
        try {
          set({ isLoading: true, error: null });
          
          const { user } = get();
          if (!user) throw new Error('No user logged in');

          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 500));

          const updatedUser = { ...user, ...userData };
          set({ 
            user: updatedUser, 
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Update failed',
            isLoading: false 
          });
        }
      },

      addAddress: (address) => {
        const { user } = get();
        if (!user) return;

        const newAddress: Address = {
          ...address,
          id: Date.now().toString(),
          isDefault: user.addresses.length === 0
        };

        const updatedUser = {
          ...user,
          addresses: [...user.addresses, newAddress]
        };

        set({ user: updatedUser });
      },

      updateAddress: (addressId, addressData) => {
        const { user } = get();
        if (!user) return;

        const updatedAddresses = user.addresses.map(addr =>
          addr.id === addressId ? { ...addr, ...addressData } : addr
        );

        set({ 
          user: { 
            ...user, 
            addresses: updatedAddresses 
          } 
        });
      },

      deleteAddress: (addressId) => {
        const { user } = get();
        if (!user) return;

        const updatedAddresses = user.addresses.filter(addr => addr.id !== addressId);
        
        // If deleted address was default, make first remaining address default
        if (updatedAddresses.length > 0 && !updatedAddresses.some(addr => addr.isDefault)) {
          updatedAddresses[0].isDefault = true;
        }

        set({ 
          user: { 
            ...user, 
            addresses: updatedAddresses 
          } 
        });
      },

      setDefaultAddress: (addressId) => {
        const { user } = get();
        if (!user) return;

        const updatedAddresses = user.addresses.map(addr => ({
          ...addr,
          isDefault: addr.id === addressId
        }));

        set({ 
          user: { 
            ...user, 
            addresses: updatedAddresses 
          } 
        });
      },

      addOrder: (orderData) => {
        const { user } = get();
        if (!user) return;

        const newOrder: Order = {
          ...orderData,
          id: Date.now().toString(),
          orderNumber: `ORD-${Date.now()}`,
          date: new Date().toISOString(),
        };

        const updatedUser = {
          ...user,
          orders: [newOrder, ...user.orders]
        };

        set({ user: updatedUser });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);