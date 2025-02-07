import React, { useState } from 'react';
import { Search, List } from 'lucide-react';

const DataCenter = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('old');

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-8 py-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Data Center</h1>

        <button className="w-full bg-blue-500 text-white py-3 rounded-lg mb-8 flex items-center justify-center hover:bg-blue-600 transition-colors">
          <List className="h-5 w-5 mr-2" />
          Start a List
        </button>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Find a saved report"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex space-x-4 mb-6">
          <button 
            className={`px-4 py-2 rounded-lg ${
              filterType === 'created' 
                ? 'bg-gray-100 text-gray-900' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            onClick={() => setFilterType('created')}
          >
            Created by Me
          </button>

          <div className="relative">
            <select
              className="appearance-none bg-white px-4 py-2 pr-8 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="reports">Reports</option>
              <option value="lists">Lists</option>
              <option value="analytics">Analytics</option>
            </select>
          </div>

          <div className="relative">
            <select
              className="appearance-none bg-white px-4 py-2 pr-8 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="old">Old</option>
              <option value="new">New</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No saved reports yet. Click "Start a List" to create your first report.
        </div>
      </div>
    </div>
  );
};

export default DataCenter;