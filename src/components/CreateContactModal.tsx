import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { contactServices, customFieldServices, type Contact, type CustomField } from '../firebase/services';

interface CreateContactModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const CreateContactModal: React.FC<CreateContactModalProps> = ({
  onClose,
  onSuccess
}) => {
  const [contact, setContact] = useState<Omit<Contact, 'id'>>({
    name: '',
    email: '',
    phone: '',
    title: '',
    address: {
      street: '',
      city: '',
      state: '',
      zip: '',
    },
    accountId: '',
    notes: '',
    customFields: {},
  });

  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCustomFields();
  }, []);

  const loadCustomFields = async () => {
    try {
      const fields = await customFieldServices.getAllCustomFields();
      setCustomFields(fields);
    } catch (err) {
      console.error('Error loading custom fields:', err);
      setError('Failed to load custom fields');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setContact(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value
        }
      }));
    } else {
      setContact(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleCustomFieldChange = (fieldName: string, value: any) => {
    setContact(prev => ({
      ...prev,
      customFields: {
        ...prev.customFields,
        [fieldName]: value
      }
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      await contactServices.createContact(contact);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error creating contact:', err);
      setError('Failed to create contact');
    } finally {
      setIsLoading(false);
    }
  };

  const renderCustomField = (field: CustomField) => {
    switch (field.format) {
      case 'checkbox':
        return (
          <div key={field.name} className="col-span-2">
            <div className="flex items-center h-14">
              <input
                type="checkbox"
                id={field.name}
                checked={contact.customFields[field.name] || false}
                onChange={(e) => handleCustomFieldChange(field.name, e.target.checked)}
                className="h-4 w-4 text-indigo-600 rounded border-gray-300"
              />
              <label htmlFor={field.name} className="ml-2 text-sm text-gray-700">
                {field.name}
              </label>
            </div>
          </div>
        );

      case 'select':
        return (
          <div key={field.name} className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.name}
            </label>
            <select
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Select option</option>
              {/* Add options based on field configuration */}
            </select>
          </div>
        );

      case 'currency':
        return (
          <div key={field.name} className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.name}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                value={contact.customFields[field.name] || ''}
                onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                className="w-full pl-7 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="0.00"
              />
            </div>
          </div>
        );

      case 'number':
        return (
          <div key={field.name} className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.name}
            </label>
            <input
              type="number"
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        );

      default: // text
        return (
          <div key={field.name} className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.name}
            </label>
            <input
              type="text"
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder={`Enter ${field.name.toLowerCase()}`}
            />
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Create New Contact</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-2 bg-red-50 border border-red-200 text-red-600 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={contact.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={contact.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={contact.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={contact.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter title"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={contact.address.street}
                onChange={(e) => handleInputChange('address.street', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <input
                type="text"
                value={contact.address.city}
                onChange={(e) => handleInputChange('address.city', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter city"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State
              </label>
              <input
                type="text"
                value={contact.address.state}
                onChange={(e) => handleInputChange('address.state', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter state"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ZIP Code
              </label>
              <input
                type="text"
                value={contact.address.zip}
                onChange={(e) => handleInputChange('address.zip', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter ZIP code"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account ID
              </label>
              <input
                type="text"
                value={contact.accountId}
                onChange={(e) => handleInputChange('accountId', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Enter account ID"
              />
            </div>

            {/* Custom Fields */}
            {customFields.map(renderCustomField)}

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={contact.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                rows={4}
                placeholder="Enter notes"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateContactModal;
