import React, { useState } from 'react';
import { Search, Gift, Info, MoreVertical } from 'lucide-react';

const Campaigns = () => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const stats = [
    {
      title: 'EXPECTED DONATIONS THIS YEAR',
      value: '$2,600.00',
      icon: Info,
    },
    {
      title: 'PLEDGES CURRENT CAMPAIGNS',
      value: '$188,330.00',
    },
    {
      title: 'PLEDGE QUANTITY THIS YEAR',
      value: '2',
    },
    {
      title: 'OUTSTANDING THIS YEAR',
      value: '$-17,400.00',
      icon: Info,
    },
  ];

  const campaigns = [
    { name: 'General Donation', group: 'Donation', description: '' },
    { name: 'sunday dtd', group: 'Donation', description: '' },
    { name: 'aron leshinsky', group: 'Donation', description: '' },
    { name: '5 Towns Parlor Meeting', group: 'Parlor Meeting', description: '' },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-8 py-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-600">
              Manage Campaigns
            </button>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Create New
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm text-gray-500">{stat.title}</h3>
                {stat.icon && <stat.icon className="h-4 w-4 text-gray-400" />}
              </div>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Current Campaigns</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Search campaigns..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Campaign Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Group
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {campaign.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.group}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Campaigns;