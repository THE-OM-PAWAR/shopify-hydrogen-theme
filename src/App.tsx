import React, { useState } from 'react';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { CartDrawer } from './components/Cart/CartDrawer';
import { ShopPage } from './pages/ShopPage';
import { ProductPage } from './pages/ProductPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'shop' | 'product'>('shop');
  const [currentProductHandle, setCurrentProductHandle] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleProductClick = (handle: string) => {
    setCurrentProductHandle(handle);
    setCurrentPage('product');
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage('shop');
  };


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onSearchChange={handleSearchChange} />
      
      <main className="flex-1">
        {currentPage === 'shop' ? (
          <ShopPage 
            searchQuery={searchQuery} 
            onProductClick={handleProductClick}
          />
        ) : (
          <ProductPage handle={currentProductHandle} />
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}