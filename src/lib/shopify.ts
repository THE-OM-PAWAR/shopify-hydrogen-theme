import { createStorefrontApiClient } from '@shopify/storefront-api-client';

const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

// Use a supported API version
const apiVersion = '2025-01';

if (!domain || !storefrontAccessToken) {
  throw new Error('Missing Shopify environment variables');
}

export const shopifyClient = createStorefrontApiClient({
  storeDomain: domain,
  apiVersion,
  publicAccessToken: storefrontAccessToken,
});

export async function shopifyFetch<T>({
  query,
  variables = {},
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T> {
  try {
    const response = await shopifyClient.fetch(query, { variables });

    if (response.errors) {
      throw new Error(
        `Shopify GraphQL errors: ${JSON.stringify(response.errors)}`
      );
    }

    return response.data as T;
  } catch (error) {
    console.error('Shopify API error:', error);
    throw error;
  }
}
