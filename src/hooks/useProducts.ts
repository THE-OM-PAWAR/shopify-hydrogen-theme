import { useState, useEffect } from 'react';
import { ShopifyProduct } from '../types/shopify';
import { shopifyFetch } from '../lib/shopify';
import { GET_PRODUCTS } from '../lib/queries';
import type { ProductsResponse } from '../types/shopify';

interface UseProductsOptions {
  first?: number;
  query?: string;
  sortKey?: 'TITLE' | 'PRICE' | 'CREATED_AT' | 'UPDATED_AT' | 'BEST_SELLING' | 'RELEVANCE';
  reverse?: boolean;
}

export function useProducts(options: UseProductsOptions = {}) {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [endCursor, setEndCursor] = useState<string | null>(null);

  const { first = 12, query, sortKey = 'CREATED_AT', reverse = false } = options;

  const fetchProducts = async (after?: string, reset = false) => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching products with options:', { first, after, query, sortKey, reverse });

      const response = await shopifyFetch<ProductsResponse>({
        query: GET_PRODUCTS,
        variables: {
          first,
          after,
          query,
          sortKey,
          reverse,
        },
      });

      console.log('Products response:', response);

      const newProducts = response.products.nodes;
      
      if (reset) {
        setProducts(newProducts);
      } else {
        setProducts(prev => [...prev, ...newProducts]);
      }

      setHasNextPage(response.products.pageInfo.hasNextPage);
      setEndCursor(response.products.pageInfo.endCursor || null);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (hasNextPage && endCursor && !loading) {
      fetchProducts(endCursor);
    }
  };

  const refetch = () => {
    fetchProducts(undefined, true);
  };

  useEffect(() => {
    fetchProducts(undefined, true);
  }, [query, sortKey, reverse]);

  return {
    products,
    loading,
    error,
    hasNextPage,
    loadMore,
    refetch,
  };
}