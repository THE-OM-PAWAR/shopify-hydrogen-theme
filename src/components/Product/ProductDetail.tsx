import React, { useState } from 'react';
import { Heart, ShoppingCart, Truck, Shield, RotateCcw, Star } from 'lucide-react';
import { ShopifyProduct, ShopifyProductVariant } from '../../types/shopify';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/formatPrice';

interface ProductDetailProps {
  product: ShopifyProduct;
}

export function ProductDetail({ product }: ProductDetailProps) {
  const [selectedVariant, setSelectedVariant] = useState<ShopifyProductVariant>(
    product.variants.nodes[0]
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const options: Record<string, string> = {};
    selectedVariant.selectedOptions.forEach(option => {
      options[option.name] = option.value;
    });
    return options;
  });
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { addToCart, isLoading } = useCartStore();

  // Update selected variant when options change
  React.useEffect(() => {
    const variant = product.variants.nodes.find(v =>
      v.selectedOptions.every(option =>
        selectedOptions[option.name] === option.value
      )
    );
    if (variant) {
      setSelectedVariant(variant);
      // Update selected image if variant has a specific image
      if (variant.image) {
        const imageIndex = product.images.nodes.findIndex(img => img.id === variant.image?.id);
        if (imageIndex !== -1) {
          setSelectedImageIndex(imageIndex);
        }
      }
    }
  }, [selectedOptions, product]);

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [optionName]: value
    }));
  };

  const handleAddToCart = async () => {
    if (selectedVariant.availableForSale) {
      await addToCart(selectedVariant.id, quantity);
    }
  };

  const isOnSale = selectedVariant.compareAtPrice && 
    parseFloat(selectedVariant.compareAtPrice.amount) > parseFloat(selectedVariant.price.amount);

  const images = product.images.nodes.length > 0 ? product.images.nodes : 
    (product.featuredImage ? [product.featuredImage] : []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="lg:grid lg:grid-cols-2 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
            {images[selectedImageIndex] ? (
              <img
                src={images[selectedImageIndex].url}
                alt={images[selectedImageIndex].altText || product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ShoppingCart className="h-24 w-24" />
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square overflow-hidden rounded-lg bg-gray-100 border-2 transition-colors ${
                    index === selectedImageIndex ? 'border-blue-600' : 'border-transparent'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={image.altText || product.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="mt-8 lg:mt-0">
          {/* Breadcrumb */}
          <nav className="text-sm text-gray-500 mb-4">
            <span>Home / {product.productType} / {product.title}</span>
          </nav>

          {/* Title and Vendor */}
          <div className="mb-4">
            {product.vendor && (
              <p className="text-sm text-gray-600 mb-2">{product.vendor}</p>
            )}
            <h1 className="text-3xl font-bold text-gray-900">{product.title}</h1>
          </div>

          {/* Price */}
          <div className="flex items-center space-x-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">
              {formatPrice(selectedVariant.price)}
            </span>
            {isOnSale && selectedVariant.compareAtPrice && (
              <>
                <span className="text-xl text-gray-500 line-through">
                  {formatPrice(selectedVariant.compareAtPrice)}
                </span>
                <span className="bg-red-500 text-white text-sm font-bold px-2 py-1 rounded">
                  SALE
                </span>
              </>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-2 mb-6">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-600">(42 reviews)</span>
          </div>

          {/* Description */}
          <div className="prose prose-sm text-gray-700 mb-8">
            <p>{product.description}</p>
          </div>

          {/* Product Options */}
          <div className="space-y-6">
            {product.options.map((option) => (
              <div key={option.id}>
                <h3 className="text-sm font-medium text-gray-900 mb-3">{option.name}:</h3>
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => (
                    <button
                      key={value}
                      onClick={() => handleOptionChange(option.name, value)}
                      className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
                        selectedOptions[option.name] === value
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-900 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Quantity:</h3>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="px-4 py-2 border border-gray-300 rounded-md min-w-[60px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={selectedVariant.quantityAvailable !== undefined && quantity >= selectedVariant.quantityAvailable}
                >
                  +
                </button>
              </div>
              {selectedVariant.quantityAvailable !== undefined && (
                <p className="text-sm text-gray-500 mt-2">
                  {selectedVariant.quantityAvailable} available
                </p>
              )}
            </div>
          </div>

          {/* Add to Cart */}
          <div className="flex space-x-4 mt-8">
            <button
              onClick={handleAddToCart}
              disabled={!selectedVariant.availableForSale || isLoading}
              className="flex-1 bg-gray-900 text-white py-3 px-6 rounded-md font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Adding...' : selectedVariant.availableForSale ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button className="p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
              <Heart className="h-5 w-5" />
            </button>
          </div>

          {/* Product Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <Truck className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-600">Free shipping over $50</span>
            </div>
            <div className="flex items-center space-x-3">
              <RotateCcw className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-600">30-day returns</span>
            </div>
            <div className="flex items-center space-x-3">
              <Shield className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-600">2-year warranty</span>
            </div>
          </div>

          {/* Product Tags */}
          {product.tags.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Tags:</h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span 
                    key={tag} 
                    className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}