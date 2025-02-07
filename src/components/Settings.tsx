import React, { useState, useRef } from 'react';
import { X, Settings as SettingsIcon, Plus, Trash2, Edit } from 'lucide-react';

const Settings = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeSection, setActiveSection] = useState('org-info');
  const [activeDataTab, setActiveDataTab] = useState('custom-fields');
  const [showProcessorsModal, setShowProcessorsModal] = useState(false);
  const [showCreateFieldModal, setShowCreateFieldModal] = useState(false);
  const [showCreateAssociationModal, setShowCreateAssociationModal] = useState(false);
  const [organizationInfo, setOrganizationInfo] = useState({
    companyName: '',
    fromEmail: '',
    displayName: '',
    logo: '',
    legalName: '',
    taxId: ''
  });
  const [depositAccounts, setDepositAccounts] = useState<Array<{
    accountNickname: string;
    batchPrefix: string;
    accountingName: string;
    isEditing?: boolean;
  }>>([]);
  const [customFields, setCustomFields] = useState<Array<{
    name: string;
    type: string;
    format: string;
  }>>([]);
  const [newField, setNewField] = useState({
    name: '',
    type: '',
    format: ''
  });
  const [associations, setAssociations] = useState<Array<{
    name: string;
    description?: string;
    color: string;
    isColorPickerOpen?: boolean;
  }>>([]);
  const [newAssociation, setNewAssociation] = useState({
    name: '',
    description: '',
    color: ''
  });

  const PASTEL_COLORS = [
    { value: 'bg-purple-100', label: 'Purple', textColor: 'text-purple-700' },
    { value: 'bg-green-100', label: 'Green', textColor: 'text-green-700' },
    { value: 'bg-blue-100', label: 'Blue', textColor: 'text-blue-700' },
    { value: 'bg-red-100', label: 'Red', textColor: 'text-red-700' },
    { value: 'bg-gray-100', label: 'Gray', textColor: 'text-gray-700' }
  ];

  const ASSOCIATION_COLORS = [
    { value: 'bg-rose-500', label: 'Red' },
    { value: 'bg-amber-400', label: 'Yellow' },
    { value: 'bg-gray-200', label: 'Gray' },
    { value: 'bg-emerald-500', label: 'Green' },
    { value: 'bg-sky-500', label: 'Blue' },
    { value: 'bg-indigo-500', label: 'Indigo' },
    { value: 'bg-purple-600', label: 'Purple' }
  ];

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setOrganizationInfo(prev => ({ ...prev, logo: file.name }));
    }
  };

  const handleRemoveLogo = () => {
    setOrganizationInfo(prev => ({ ...prev, logo: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEditAccount = (index: number) => {
    setDepositAccounts(accounts => accounts.map((account, i) => ({
      ...account,
      isEditing: i === index ? !account.isEditing : account.isEditing
    })));
  };

  const handleUpdateAccount = (index: number, field: string, value: string) => {
    setDepositAccounts(accounts => accounts.map((account, i) => 
      i === index ? { ...account, [field]: value } : account
    ));
  };

  const handleCreateField = () => {
    if (newField.name && newField.type && newField.format) {
      setCustomFields([...customFields, {
        name: newField.name,
        type: newField.type,
        format: newField.format
      }]);
      setNewField({ name: '', type: '', format: '' });
      setShowCreateFieldModal(false);
    }
  };

  const handleDeleteField = (index: number) => {
    setCustomFields(fields => fields.filter((_, i) => i !== index));
  };

  const handleCreateAssociation = () => {
    if (newAssociation.name && newAssociation.color) {
      setAssociations([...associations, newAssociation]);
      setNewAssociation({ name: '', description: '', color: '' });
      setShowCreateAssociationModal(false);
    }
  };

  const handleDeleteAssociation = (index: number) => {
    setAssociations(items => items.filter((_, i) => i !== index));
  };

  const handleColorClick = (index: number, color: string) => {
    setAssociations(items => items.map((item, i) => ({
      ...item,
      color: i === index ? color : item.color,
      isColorPickerOpen: false
    })));
  };

  const toggleColorPicker = (index: number) => {
    setAssociations(items => items.map((item, i) => ({
      ...item,
      isColorPickerOpen: i === index ? !item.isColorPickerOpen : false
    })));
  };

  const menuItems = [
    { id: 'org-info', label: 'Company Info', active: true },
    { id: 'billing', label: 'Billing', active: false },
    { id: 'accounting', label: 'Accounting', active: false },
    { id: 'letters', label: 'Letters', active: false },
    { id: 'data-org', label: 'Data Organization', active: false },
    { id: 'users', label: 'Users', active: false },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="min-h-screen bg-gray-50">
        <div className="flex">
          {/* Settings Sidebar */}
          <div className="w-64 bg-white p-6">
            <h2 className="text-sm font-medium text-gray-500 mb-4">ADMIN SETTINGS</h2>
            <nav className="space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full text-left px-3 py-2 text-sm font-medium rounded-md ${
                    item.id === activeSection
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-8">
            <div className="max-w-3xl">
              {activeSection === 'org-info' && (
                <>
                  <input
                    type="text"
                    value={organizationInfo.companyName}
                    onChange={(e) => setOrganizationInfo(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Enter Company Name"
                    className="text-2xl font-bold text-gray-900 mb-2 w-full border-none focus:outline-none focus:ring-0 bg-transparent"
                  />
                  <p className="text-sm text-gray-500 mb-8">Dates and times stored in Eastern Standard Time</p>

                  {/* Outgoing Emails Section */}
                  <div className="mb-8">
                    <h2 className="text-lg font-medium text-gray-500 mb-4">OUTGOING EMAILS</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          From Email
                        </label>
                        <input
                          type="email"
                          value={organizationInfo.fromEmail}
                          onChange={(e) => setOrganizationInfo(prev => ({ ...prev, fromEmail: e.target.value }))}
                          placeholder="Enter email address"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Display Name
                        </label>
                        <input
                          type="text"
                          value={organizationInfo.displayName}
                          onChange={(e) => setOrganizationInfo(prev => ({ ...prev, displayName: e.target.value }))}
                          placeholder="Enter display name"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Logo
                      </label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept=".png,.jpg,.jpeg,.pdf"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      {organizationInfo.logo ? (
                        <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-md w-fit">
                          <span className="text-blue-600">📎</span>
                          <span className="text-blue-600">{organizationInfo.logo}</span>
                          <button 
                            onClick={handleRemoveLogo}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Upload Logo (PNG, JPG, PDF)
                        </button>
                      )}
                    </div>

                    <button className="mt-4 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                      Set SMTP2GO Settings
                    </button>

                    <div className="mt-6 flex justify-end space-x-4">
                      <button className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancel
                      </button>
                      <button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-md text-sm font-medium hover:bg-indigo-100">
                        Save Changes
                      </button>
                    </div>
                  </div>

                  {/* Legal Information Section */}
                  <div>
                    <h2 className="text-lg font-medium text-gray-500 mb-4">LEGAL INFORMATION</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Company Legal Name
                        </label>
                        <input
                          type="text"
                          value={organizationInfo.legalName}
                          onChange={(e) => setOrganizationInfo(prev => ({ ...prev, legalName: e.target.value }))}
                          placeholder="Enter legal company name"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Company EIN
                        </label>
                        <input
                          type="text"
                          value={organizationInfo.taxId}
                          onChange={(e) => setOrganizationInfo(prev => ({ ...prev, taxId: e.target.value }))}
                          placeholder="Enter EIN"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-4">
                      <button className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancel
                      </button>
                      <button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-md text-sm font-medium hover:bg-indigo-100">
                        Save Changes
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeSection === 'billing' && (
                <>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Billing Settings</h1>
                  
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-lg font-medium text-gray-500 mb-4">PAYMENT METHODS</h2>
                      <div className="border border-gray-200 rounded-lg">
                        <div className="p-4 flex justify-between items-center">
                          <div className="flex items-center">
                            <h3 className="text-base font-medium text-gray-900">Billing Gateway Settings</h3>
                          </div>
                          <button
                            className="p-2 text-gray-400 hover:text-gray-600"
                            onClick={() => {/* Handle settings click */}}
                          >
                            <SettingsIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-lg font-medium text-gray-500 mb-4">PROCESSORS</h2>
                      <div className="border border-gray-200 rounded-lg divide-y">
                        <button
                          onClick={() => setShowProcessorsModal(true)}
                          className="w-full p-4 text-indigo-600 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <Plus className="h-5 w-5" />
                          Add Processor
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeSection === 'accounting' && (
                <>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Accounting Settings</h1>
                  
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-lg font-medium text-purple-400 mb-4">DEPOSIT ACCOUNTS</h2>
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-white">
                            <tr>
                              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Account Nickname
                              </th>
                              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Batch Prefix
                              </th>
                              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Accounting Name
                              </th>
                              <th scope="col" className="relative px-6 py-3">
                                <span className="sr-only">Edit</span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {depositAccounts.map((account, index) => (
                              <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {account.isEditing ? (
                                    <input
                                      type="text"
                                      value={account.accountNickname}
                                      onChange={(e) => handleUpdateAccount(index, 'accountNickname', e.target.value)}
                                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                      placeholder="Enter nickname"
                                    />
                                  ) : (
                                    <span className="text-sm text-gray-900">
                                      {account.accountNickname || '—'}
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {account.isEditing ? (
                                    <input
                                      type="text"
                                      value={account.batchPrefix}
                                      onChange={(e) => handleUpdateAccount(index, 'batchPrefix', e.target.value)}
                                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                      placeholder="Enter prefix"
                                    />
                                  ) : (
                                    <span className="text-sm text-gray-900">
                                      {account.batchPrefix || '—'}
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {account.isEditing ? (
                                    <input
                                      type="text"
                                      value={account.accountingName}
                                      onChange={(e) => handleUpdateAccount(index, 'accountingName', e.target.value)}
                                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                      placeholder="Enter name"
                                    />
                                  ) : (
                                    <span className="text-sm text-gray-900">
                                      {account.accountingName || '—'}
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <button 
                                    onClick={() => handleEditAccount(index)}
                                    className="text-gray-400 hover:text-gray-500"
                                  >
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="p-4 bg-white">
                          <button
                            onClick={() => {
                              setDepositAccounts([...depositAccounts, {
                                accountNickname: '',
                                batchPrefix: '',
                                accountingName: ''
                              }]);
                            }}
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            <Plus className="h-5 w-5 mr-2" />
                            Add Deposit Account
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeSection === 'data-org' && (
                <>
                  <h1 className="text-2xl font-bold text-gray-900 mb-8">Data Organization</h1>
                  
                  {/* Tabs */}
                  <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                      <button
                        onClick={() => setActiveDataTab('custom-fields')}
                        className={`${
                          activeDataTab === 'custom-fields'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } whitespace-nowrap pb-4 px-1 border-b-2 font-medium`}
                      >
                        Custom Fields
                      </button>
                      <button
                        onClick={() => setActiveDataTab('associations')}
                        className={`${
                          activeDataTab === 'associations'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } whitespace-nowrap pb-4 px-1 border-b-2 font-medium`}
                      >
                        Associations
                      </button>
                      <button
                        onClick={() => setActiveDataTab('scratch-lists')}
                        className={`${
                          activeDataTab === 'scratch-lists'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } whitespace-nowrap pb-4 px-1 border-b-2 font-medium`}
                      >
                        Scratch Lists
                      </button>
                    </nav>
                  </div>

                  {/* Content */}
                  <div className="mt-6">
                    {activeDataTab === 'custom-fields' && (
                      <div>
                        <button
                          onClick={() => setShowCreateFieldModal(true)}
                          className="mb-6 inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <Plus className="h-5 w-5 mr-2" />
                          Create Custom Field
                        </button>

                        <div className="mt-4">
                          <table className="min-w-full">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10"></th>
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Format</th>
                                <th className="pb-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {customFields.map((field, index) => (
                                <tr key={index}>
                                  <td className="py-4">
                                    <button className="text-gray-400 hover:text-gray-600">
                                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                      </svg>
                                    </button>
                                  </td>
                                  <td className="py-4 text-sm text-gray-900">{field.name}</td>
                                  <td className="py-4 text-sm text-gray-900">{field.format}</td>
                                  <td className="py-4 text-right space-x-2">
                                    <button 
                                      onClick={() => handleDeleteField(index)}
                                      className="text-gray-400 hover:text-gray-600"
                                    >
                                      <Trash2 className="h-5 w-5" />
                                    </button>
                                    <button className="text-gray-400 hover:text-gray-600">
                                      <Edit className="h-5 w-5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    {activeDataTab === 'associations' && (
                      <div>
                        <button
                          onClick={() => setShowCreateAssociationModal(true)}
                          className="mb-6 inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <Plus className="h-5 w-5 mr-2" />
                          Create Association
                        </button>

                        <div className="mt-4">
                          <table className="min-w-full">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10"></th>
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Association Name</th>
                                <th className="pb-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                <th className="pb-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {associations.map((association, index) => (
                                <tr key={index} className="relative">
                                  <td className="py-4">
                                    <button 
                                      onClick={() => toggleColorPicker(index)}
                                      className={`w-5 h-5 ${association.color}`}
                                    />
                                    {association.isColorPickerOpen && (
                                      <div className="absolute left-0 mt-1 flex bg-white border border-gray-100 shadow-sm">
                                        {ASSOCIATION_COLORS.map((color) => (
                                          <button
                                            key={color.value}
                                            onClick={() => handleColorClick(index, color.value)}
                                            className={`w-5 h-5 ${color.value}`}
                                            title={color.label}
                                          />
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-4">
                                    <div className="flex items-center">
                                      <span className={`px-3 py-1 text-sm font-medium text-white ${association.color} rounded`}>
                                        {association.name}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-4 text-sm text-gray-900">{association.description || '—'}</td>
                                  <td className="py-4 text-right space-x-2">
                                    <button 
                                      onClick={() => handleDeleteAssociation(index)}
                                      className="text-gray-400 hover:text-gray-600"
                                    >
                                      <Trash2 className="h-5 w-5" />
                                    </button>
                                    <button className="text-gray-400 hover:text-gray-600">
                                      <Edit className="h-5 w-5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Create Custom Field Modal */}
                  {showCreateFieldModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-6">
                          <h2 className="text-lg text-gray-400 font-medium">CREATE CUSTOM FIELD</h2>
                          <button 
                            onClick={() => {
                              setShowCreateFieldModal(false);
                              setNewField({ name: '', type: '', format: '' });
                            }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Name
                            </label>
                            <input
                              type="text"
                              value={newField.name}
                              onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              placeholder="Enter field name"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Type
                              </label>
                              <select 
                                value={newField.type}
                                onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="">Select type</option>
                                <option value="text">Text</option>
                                <option value="number">Number</option>
                                <option value="select">Select</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="currency">Currency</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Format
                              </label>
                              <select 
                                value={newField.format}
                                onChange={(e) => setNewField({ ...newField, format: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="">Select format</option>
                                <option value="text">Text</option>
                                <option value="select">Select</option>
                                <option value="number">Number</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="currency">Currency</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 flex justify-end space-x-3">
                          <button
                            onClick={() => {
                              setShowCreateFieldModal(false);
                              setNewField({ name: '', type: '', format: '' });
                            }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleCreateField}
                            disabled={!newField.name || !newField.type || !newField.format}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Create Association Modal */}
                  {showCreateAssociationModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-6">
                          <h2 className="text-lg text-gray-400 font-medium">CREATE ASSOCIATION</h2>
                          <button 
                            onClick={() => {
                              setShowCreateAssociationModal(false);
                              setNewAssociation({ name: '', description: '', color: '' });
                            }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Name
                            </label>
                            <input
                              type="text"
                              value={newAssociation.name}
                              onChange={(e) => setNewAssociation({ ...newAssociation, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              placeholder="Enter association name"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Description
                            </label>
                            <input
                              type="text"
                              value={newAssociation.description}
                              onChange={(e) => setNewAssociation({ ...newAssociation, description: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              placeholder="Enter description (optional)"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Color
                            </label>
                            <div className="flex">
                              {ASSOCIATION_COLORS.map((color) => (
                                <button
                                  key={color.value}
                                  onClick={() => setNewAssociation({ ...newAssociation, color: color.value })}
                                  className={`w-5 h-5 ${color.value}`}
                                  title={color.label}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 flex justify-end space-x-3">
                          <button
                            onClick={() => {
                              setShowCreateAssociationModal(false);
                              setNewAssociation({ name: '', description: '', color: '' });
                            }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleCreateAssociation}
                            disabled={!newAssociation.name || !newAssociation.color}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Processors Modal */}
          {showProcessorsModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-6 border-b">
                  <h2 className="text-xl font-semibold">Processors</h2>
                  <button
                    onClick={() => setShowProcessorsModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-6">
                  <button
                    className="w-full flex items-center gap-2 text-indigo-600 font-medium"
                    onClick={() => {/* Handle add processor */}}
                  >
                    <Plus className="h-5 w-5" />
                    Add Processor
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;