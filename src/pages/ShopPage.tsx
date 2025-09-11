import React, { useState, useEffect } from 'react';
import { useProducts } from '../hooks/useProducts';
import { ProductGrid } from '../components/Product/ProductGrid';
import { ProductFilters } from '../components/Filters/ProductFilters';

interface ShopPageProps {
  searchQuery?: string;
  onProductClick?: (handle: string) => void;
}

export function ShopPage({ searchQuery, onProductClick }: ShopPageProps) {
  const [filters, setFilters] = useState({
    sortBy: 'CREATED_AT',
    minPrice: '',
    maxPrice: '',
    inStock: false,
    tags: [] as string[],
  });

  // Build query string for Shopify search
  const buildSearchQuery = () => {
    const queryParts: string[] = [];
    
    if (searchQuery) {
      queryParts.push(searchQuery);
    }
    
    if (filters.inStock) {
      queryParts.push('available:true');
    }
    
    if (filters.minPrice) {
      queryParts.push(`price:>=${filters.minPrice}`);
    }
    
    if (filters.maxPrice) {
      queryParts.push(`price:<=${filters.maxPrice}`);
    }
    
    filters.tags.forEach(tag => {
      queryParts.push(`tag:${tag}`);
    });
    
    return queryParts.length > 0 ? queryParts.join(' AND ') : undefined;
  };

  const { products, loading, error, hasNextPage, loadMore } = useProducts({
    query: buildSearchQuery(),
    sortKey: filters.sortBy as any,
    reverse: filters.sortBy === 'PRICE' ? false : true,
    first: 12,
  });

  // Extract unique tags from products for filter options
  const availableTags = Array.from(
    new Set(products.flatMap(product => product.tags))
  ).sort();

  // Debug logging
  React.useEffect(() => {
    console.log('ShopPage state:', { 
      products: products.length, 
      loading, 
      error, 
      searchQuery,
      query: buildSearchQuery()
    });
  }, [products, loading, error, searchQuery]);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
        </h1>
        {products.length > 0 && (
          <p className="text-gray-600">
            {searchQuery 
              ? `${products.length} product${products.length === 1 ? '' : 's'} found`
              : `${products.length} product${products.length === 1 ? '' : 's'} available`
            }
          </p>
        )}
      </div>

      {/* Filters */}
      <ProductFilters
        onFiltersChange={setFilters}
        availableTags={availableTags}
      />

      {/* Error State */}
      {error && (
        <div className="text-center py-12">
          <p className="text-red-600 text-lg mb-2">Failed to load products</p>
          <p className="text-gray-500">{error}</p>
        </div>
      )}

      {/* Product Grid */}
      <ProductGrid
        products={products}
        loading={loading && products.length === 0}
        onProductClick={onProductClick}
      />

      {/* Load More */}
      {hasNextPage && (
        <div className="text-center mt-12">
          <button
            onClick={loadMore}
            disabled={loading}
            className="bg-gray-900 text-white px-8 py-3 rounded-md font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Loading...' : 'Load More Products'}
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && products.length === 0 && !error && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-2">
            {searchQuery ? 'No products found matching your search' : 'No products available'}
          </p>
          <p className="text-gray-400">
            {searchQuery ? 'Try adjusting your search terms or filters' : 'Check back later for new arrivals'}
          </p>
        </div>
      )}
    </div>
  );
}