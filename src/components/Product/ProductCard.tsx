import React from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import { ShopifyProduct } from '../../types/shopify';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/formatPrice';

interface ProductCardProps {
  product: ShopifyProduct;
  onProductClick?: (handle: string) => void;
}

export function ProductCard({ product, onProductClick }: ProductCardProps) {
  const { addToCart, isLoading } = useCartStore();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const firstAvailableVariant = product.variants.nodes.find(
      variant => variant.availableForSale
    );
    
    if (firstAvailableVariant) {
      await addToCart(firstAvailableVariant.id);
    }
  };

  const handleCardClick = () => {
    onProductClick?.(product.handle);
  };

  const isOnSale = product.compareAtPriceRange?.minVariantPrice.amount && 
    parseFloat(product.compareAtPriceRange.minVariantPrice.amount) > parseFloat(product.priceRange.minVariantPrice.amount);

  const hasAvailableVariants = product.variants.nodes.some(variant => variant.availableForSale);

  return (
    <div 
      className="group cursor-pointer bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
      onClick={handleCardClick}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {product.featuredImage ? (
          <img
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ShoppingCart className="h-16 w-16" />
          </div>
        )}
        
        {/* Sale Badge */}
        {isOnSale && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            SALE
          </div>
        )}

        {/* Quick Actions */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-2">
          <button 
            className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <Heart className="h-4 w-4 text-gray-700" />
          </button>
        </div>

        {/* Quick Add to Cart */}
        {hasAvailableVariants && (
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={handleAddToCart}
              disabled={isLoading}
              className="w-full bg-black/90 backdrop-blur-sm text-white py-2 px-4 rounded font-medium hover:bg-black transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Adding...' : 'Quick Add'}
            </button>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="mb-2">
          {product.vendor && (
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
              {product.vendor}
            </p>
          )}
        </div>

        <h3 className="font-medium text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.title}
        </h3>

        {/* Price */}
        <div className="flex items-center space-x-2">
          <span className="font-bold text-gray-900">
            {formatPrice(product.priceRange.minVariantPrice)}
          </span>
          
          {isOnSale && product.compareAtPriceRange && (
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.compareAtPriceRange.minVariantPrice)}
            </span>
          )}
        </div>

        {/* Availability */}
        {!hasAvailableVariants && (
          <p className="text-sm text-red-600 mt-1">Out of Stock</p>
        )}

        {/* Product Tags */}
        {product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product.tags.slice(0, 2).map((tag) => (
              <span 
                key={tag} 
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}