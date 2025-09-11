import React from 'react';
import { X, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { formatPrice } from '../../utils/formatPrice';

export function CartDrawer() {
  const { cart, isOpen, closeCart, updateCartLine, removeFromCart, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  if (!isOpen) return null;

  const handleCheckout = () => {
    if (isAuthenticated) {
      // Custom checkout will be handled by CheckoutModal in Header
      closeCart();
    } else if (cart?.checkoutUrl) {
      window.open(cart.checkoutUrl, '_self');
    }
  };

  const cartLines = cart?.lines.nodes || [];

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={closeCart}
      />
      
      {/* Cart Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-xl transform transition-transform">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Shopping Cart ({cart?.totalQuantity || 0})
            </h2>
            <button
              onClick={closeCart}
              className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {cartLines.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">Your cart is empty</p>
                <p className="text-gray-400">Add some items to get started!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {cartLines.map((line) => (
                  <div key={line.id} className="flex space-x-4">
                    {/* Product Image */}
                    <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                      {line.merchandise.product.featuredImage ? (
                        <img
                          src={line.merchandise.product.featuredImage.url}
                          alt={line.merchandise.product.featuredImage.altText || line.merchandise.product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {line.merchandise.product.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {line.merchandise.title}
                      </p>
                      
                      {/* Variant Options */}
                      {line.merchandise.selectedOptions
                        .filter(option => option.name !== 'Title')
                        .map((option) => (
                          <p key={option.name} className="text-xs text-gray-500">
                            {option.name}: {option.value}
                          </p>
                        ))}

                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateCartLine(line.id, line.quantity - 1)}
                            disabled={isLoading || line.quantity <= 1}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">
                            {line.quantity}
                          </span>
                          <button
                            onClick={() => updateCartLine(line.id, line.quantity + 1)}
                            disabled={isLoading}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Price and Remove */}
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {formatPrice(line.cost.totalAmount)}
                          </span>
                          <button
                            onClick={() => removeFromCart(line.id)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {cart && cartLines.length > 0 && (
            <div className="border-t border-gray-200 p-6 space-y-4">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.cost.subtotalAmount)}</span>
                </div>
                {cart.cost.totalTaxAmount && parseFloat(cart.cost.totalTaxAmount.amount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>{formatPrice(cart.cost.totalTaxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-2">
                  <span>Total</span>
                  <span>{formatPrice(cart.cost.totalAmount)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isAuthenticated ? 'Proceed to Checkout' : 'Checkout with Shopify'}
              </button>

              <p className="text-xs text-gray-500 text-center">
                {isAuthenticated ? 'Complete your order with our secure checkout' : 'Shipping and taxes calculated at checkout'}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}