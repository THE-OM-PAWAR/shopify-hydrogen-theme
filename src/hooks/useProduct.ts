import { useState, useEffect } from 'react';
import { ShopifyProduct } from '../types/shopify';
import { shopifyFetch } from '../lib/shopify';
import { GET_PRODUCT } from '../lib/queries';
import type { ProductResponse } from '../types/shopify';

export function useProduct(handle: string) {
  const [product, setProduct] = useState<ShopifyProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!handle) return;

      try {
        setLoading(true);
        setError(null);

        const response = await shopifyFetch<ProductResponse>({
          query: GET_PRODUCT,
          variables: { handle },
        });

        setProduct(response.product);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [handle]);

  return {
    product,
    loading,
    error,
  };
}