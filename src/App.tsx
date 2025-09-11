import React, { useState } from 'react';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { CartDrawer } from './components/Cart/CartDrawer';
import { ShopPage } from './pages/ShopPage';
import { ProductPage } from './pages/ProductPage';
import { AccountPage } from './components/Account/AccountPage';
import { useAuthStore } from './store/authStore';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'shop' | 'product' | 'account'>('shop');
  const [currentProductHandle, setCurrentProductHandle] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { isAuthenticated } = useAuthStore();

  const handleProductClick = (handle: string) => {
    setCurrentProductHandle(handle);
    setCurrentPage('product');
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage('shop');
  };

  const handleAccountClick = () => {
    if (isAuthenticated) {
      setCurrentPage('account');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header 
        onSearchChange={handleSearchChange}
        onAccountClick={handleAccountClick}
      />
      
      <main className="flex-1">
        {currentPage === 'shop' ? (
          <ShopPage 
            searchQuery={searchQuery} 
            onProductClick={handleProductClick}
          />
        ) : (
          <ProductPage handle={currentProductHandle} />
        ) : currentPage === 'account' ? (
          <AccountPage />
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}