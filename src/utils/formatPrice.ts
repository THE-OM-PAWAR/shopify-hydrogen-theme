import { ShopifyMoney } from '../types/shopify';

export function formatPrice(money: ShopifyMoney): string {
  const amount = parseFloat(money.amount);
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: money.currencyCode,
  }).format(amount);
}

export function formatPriceRange(min: ShopifyMoney, max: ShopifyMoney): string {
  const minFormatted = formatPrice(min);
  const maxFormatted = formatPrice(max);
  
  if (min.amount === max.amount) {
    return minFormatted;
  }
  
  return `${minFormatted} - ${maxFormatted}`;
}