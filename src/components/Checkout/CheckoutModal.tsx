import React, { useState } from 'react';
import { X, MapPin, CreditCard, Truck } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore, Address } from '../../store/authStore';
import { formatPrice } from '../../utils/formatPrice';
import { AddressForm } from './AddressForm';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const { cart } = useCartStore();
  const { user, isAuthenticated, addOrder } = useAuthStore();
  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address');
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(
    user?.addresses.find(addr => addr.isDefault) || null
  );
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  if (!isOpen || !cart) return null;

  const cartLines = cart.lines.nodes;
  const subtotal = parseFloat(cart.cost.subtotalAmount.amount);
  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !isAuthenticated) return;

    setIsPlacingOrder(true);
    
    // Simulate order processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const orderItems = cartLines.map(line => ({
      id: line.id,
      title: line.merchandise.product.title,
      variant: line.merchandise.title,
      quantity: line.quantity,
      price: parseFloat(line.merchandise.price.amount),
      image: line.merchandise.product.featuredImage?.url
    }));

    addOrder({
      status: 'pending',
      paymentMethod,
      total,
      items: orderItems,
      shippingAddress: selectedAddress
    });

    setIsPlacingOrder(false);
    onClose();
    
    // Show success message
    alert('Order placed successfully! You will receive a confirmation email shortly.');
  };

  const renderAddressStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Shipping Address</h3>
      
      {user?.addresses.length === 0 || showAddressForm ? (
        <AddressForm
          onSave={(address) => {
            setSelectedAddress(address);
            setShowAddressForm(false);
            setStep('payment');
          }}
          onCancel={() => setShowAddressForm(false)}
        />
      ) : (
        <div className="space-y-4">
          {user?.addresses.map((address) => (
            <div
              key={address.id}
              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedAddress?.id === address.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onClick={() => setSelectedAddress(address)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">
                    {address.firstName} {address.lastName}
                  </p>
                  <p className="text-gray-600">
                    {address.address1}
                    {address.address2 && `, ${address.address2}`}
                  </p>
                  <p className="text-gray-600">
                    {address.city}, {address.province} {address.zip}
                  </p>
                  <p className="text-gray-600">{address.country}</p>
                  {address.phone && (
                    <p className="text-gray-600">{address.phone}</p>
                  )}
                </div>
                {address.isDefault && (
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    Default
                  </span>
                )}
              </div>
            </div>
          ))}
          
          <button
            onClick={() => setShowAddressForm(true)}
            className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-800 transition-colors"
          >
            + Add New Address
          </button>
          
          <button
            onClick={() => setStep('payment')}
            disabled={!selectedAddress}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Continue to Payment
          </button>
        </div>
      )}
    </div>
  );

  const renderPaymentStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Payment Method</h3>
      
      <div className="space-y-4">
        <div
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            paymentMethod === 'cod'
              ? 'border-blue-600 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onClick={() => setPaymentMethod('cod')}
        >
          <div className="flex items-center space-x-3">
            <Truck className="h-6 w-6 text-gray-600" />
            <div>
              <p className="font-medium">Cash on Delivery</p>
              <p className="text-sm text-gray-600">Pay when your order is delivered</p>
            </div>
          </div>
        </div>

        <div
          className={`p-4 border rounded-lg cursor-pointer transition-colors opacity-50 cursor-not-allowed ${
            paymentMethod === 'online'
              ? 'border-blue-600 bg-blue-50'
              : 'border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-3">
            <CreditCard className="h-6 w-6 text-gray-600" />
            <div>
              <p className="font-medium">Online Payment</p>
              <p className="text-sm text-gray-600">Coming soon</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <button
          onClick={() => setStep('address')}
          className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-md font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => setStep('review')}
          className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors"
        >
          Review Order
        </button>
      </div>
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Order Review</h3>
      
      {/* Order Items */}
      <div className="space-y-4">
        <h4 className="font-medium">Items ({cart.totalQuantity})</h4>
        {cartLines.map((line) => (
          <div key={line.id} className="flex space-x-4">
            <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
              {line.merchandise.product.featuredImage ? (
                <img
                  src={line.merchandise.product.featuredImage.url}
                  alt={line.merchandise.product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Truck className="h-6 w-6 text-gray-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium">{line.merchandise.product.title}</p>
              <p className="text-sm text-gray-600">{line.merchandise.title}</p>
              <p className="text-sm text-gray-600">Qty: {line.quantity}</p>
            </div>
            <p className="font-medium">{formatPrice(line.cost.totalAmount)}</p>
          </div>
        ))}
      </div>

      {/* Shipping Address */}
      <div>
        <h4 className="font-medium mb-2">Shipping Address</h4>
        {selectedAddress && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="font-medium">
              {selectedAddress.firstName} {selectedAddress.lastName}
            </p>
            <p>{selectedAddress.address1}</p>
            {selectedAddress.address2 && <p>{selectedAddress.address2}</p>}
            <p>
              {selectedAddress.city}, {selectedAddress.province} {selectedAddress.zip}
            </p>
            <p>{selectedAddress.country}</p>
          </div>
        )}
      </div>

      {/* Payment Method */}
      <div>
        <h4 className="font-medium mb-2">Payment Method</h4>
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="flex items-center space-x-2">
            <Truck className="h-5 w-5" />
            <span>Cash on Delivery</span>
          </p>
        </div>
      </div>

      {/* Order Summary */}
      <div className="border-t pt-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-semibold text-lg border-t pt-2">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <button
          onClick={() => setStep('payment')}
          className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-md font-medium hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handlePlaceOrder}
          disabled={isPlacingOrder}
          className="flex-1 bg-green-600 text-white py-3 px-4 rounded-md font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold">Checkout</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-md">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            {/* Progress Steps */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 ${step === 'address' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <MapPin className="h-5 w-5" />
                  <span className="text-sm font-medium">Address</span>
                </div>
                <div className="w-8 h-px bg-gray-300"></div>
                <div className={`flex items-center space-x-2 ${step === 'payment' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <CreditCard className="h-5 w-5" />
                  <span className="text-sm font-medium">Payment</span>
                </div>
                <div className="w-8 h-px bg-gray-300"></div>
                <div className={`flex items-center space-x-2 ${step === 'review' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <Truck className="h-5 w-5" />
                  <span className="text-sm font-medium">Review</span>
                </div>
              </div>
            </div>

            {step === 'address' && renderAddressStep()}
            {step === 'payment' && renderPaymentStep()}
            {step === 'review' && renderReviewStep()}
          </div>
        </div>
      </div>
    </>
  );
}