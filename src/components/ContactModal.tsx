import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, MapPin, Calendar, Send } from 'lucide-react';
import { contactServices, customFieldServices, type Contact, type CustomField } from '../firebase/services';

interface ContactModalProps {
  contactId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const ContactModal: React.FC<ContactModalProps> = ({
  contactId,
  onClose,
  onSuccess
}) => {
  const [contact, setContact] = useState<Contact | null>(null);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [contactId]);

  const loadData = async () => {
    try {
      const [contactData, fields] = await Promise.all([
        contactServices.getContactById(contactId),
        customFieldServices.getAllCustomFields()
      ]);
      
      if (!contactData) {
        throw new Error('Contact not found');
      }

      setContact(contactData);
      setCustomFields(fields);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load contact data');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (!contact) return;

    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setContact(prev => ({
        ...prev!,
        [parent]: {
          ...prev![parent as keyof typeof prev],
          [child]: value
        }
      }));
    } else {
      setContact(prev => ({ ...prev!, [field]: value }));
    }
  };

  const handleCustomFieldChange = (fieldName: string, value: any) => {
    if (!contact) return;

    setContact(prev => ({
      ...prev!,
      customFields: {
        ...prev!.customFields,
        [fieldName]: value
      }
    }));
  };

  const handleSave = async () => {
    if (!contact) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await contactServices.updateContact(contact.id!, contact);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error updating contact:', err);
      setError('Failed to update contact');
    } finally {
      setIsLoading(false);
    }
  };

  const renderCustomField = (field: CustomField) => {
    if (!contact) return null;

    switch (field.format) {
      case 'checkbox':
        return (
          <div key={field.name} className="mt-4">
            <div className="flex items-center">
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
          <div key={field.name} className="mt-4">
            <label className="block text-sm text-gray-700">
              {field.name}
            </label>
            <select
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              <option value="">Select...</option>
              {/* Add options based on field configuration */}
            </select>
          </div>
        );

      case 'currency':
        return (
          <div key={field.name} className="mt-4">
            <label className="block text-sm text-gray-700">
              {field.name}
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                value={contact.customFields[field.name] || ''}
                onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                className="pl-7 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="0.00"
              />
            </div>
          </div>
        );

      case 'number':
        return (
          <div key={field.name} className="mt-4">
            <label className="block text-sm text-gray-700">
              {field.name}
            </label>
            <input
              type="number"
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        );

      default: // text
        return (
          <div key={field.name} className="mt-4">
            <label className="block text-sm text-gray-700">
              {field.name}
            </label>
            <input
              type="text"
              value={contact.customFields[field.name] || ''}
              onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        );
    }
  };

  if (!contact) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{contact.name}</h2>
              <p className="text-sm text-gray-500">Account ID: {contact.accountId}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="mt-4 p-2 bg-red-50 border border-red-200 text-red-600 rounded">
              {error}
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Contact Details</h3>
              
              <div className="mt-4 space-y-4">
                <div className="flex items-center space-x-2">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    value={contact.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <input
                    type="tel"
                    value={contact.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>

                <div className="flex items-start space-x-2">
                  <MapPin className="h-5 w-5 text-gray-400 mt-1" />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={contact.address.street}
                      onChange={(e) => handleInputChange('address.street', e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="Street"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={contact.address.city}
                        onChange={(e) => handleInputChange('address.city', e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="City"
                      />
                      <input
                        type="text"
                        value={contact.address.state}
                        onChange={(e) => handleInputChange('address.state', e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="State"
                      />
                    </div>
                    <input
                      type="text"
                      value={contact.address.zip}
                      onChange={(e) => handleInputChange('address.zip', e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="ZIP"
                    />
                  </div>
                </div>
              </div>

              {/* Custom Fields */}
              <div className="mt-6">
                {customFields.map(renderCustomField)}
              </div>
            </div>

            <div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900">Activity Summary</h3>
                <div className="mt-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Last Contact</span>
                    <span className="text-gray-900">{contact.lastContact || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <button className="w-full flex justify-center items-center px-4 py-2 border border-indigo-600 rounded-md shadow-sm text-sm font-medium text-indigo-600 hover:bg-indigo-50">
                  <Calendar className="h-5 w-5 mr-2" />
                  Schedule Meeting
                </button>
                <button className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Send className="h-5 w-5 mr-2" />
                  Send Email
                </button>
              </div>

              <div className="mt-6">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={6}
                  value={contact.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="Add notes about this contact..."
                />
              </div>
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
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactModal;
