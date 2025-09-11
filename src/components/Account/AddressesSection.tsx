import React, { useState } from 'react';
import { Plus, Edit2, Trash2, MapPin } from 'lucide-react';
import { useAuthStore, Address } from '../../store/authStore';
import { AddressForm } from '../Checkout/AddressForm';

export function AddressesSection() {
  const { user, deleteAddress, setDefaultAddress } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleDelete = (addressId: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      deleteAddress(addressId);
    }
  };

  const handleSave = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  if (!user) return null;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Shipping Addresses</h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Address</span>
          </button>
        )}
      </div>

      {showForm ? (
        <AddressForm
          address={editingAddress || undefined}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <div className="space-y-4">
          {user.addresses.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">No addresses saved</p>
              <p className="text-gray-400">Add an address to make checkout faster</p>
            </div>
          ) : (
            user.addresses.map((address) => (
              <div
                key={address.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <p className="font-medium text-gray-900">
                        {address.firstName} {address.lastName}
                      </p>
                      {address.isDefault && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    
                    {address.company && (
                      <p className="text-gray-600">{address.company}</p>
                    )}
                    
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

                    {!address.isDefault && (
                      <button
                        onClick={() => setDefaultAddress(address.id)}
                        className="text-blue-600 hover:text-blue-800 text-sm mt-2"
                      >
                        Set as default
                      </button>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(address)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}