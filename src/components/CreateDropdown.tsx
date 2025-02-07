import React, { useState, useRef, useEffect } from 'react';
import { Plus } from 'lucide-react';

const CreateDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const menuItems = [
    { id: 'contact', label: 'Contact' },
    { id: 'task', label: 'Task' },
    { id: 'note', label: 'Note' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
      >
        <Plus className="h-5 w-5" />
        Create
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-50">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setIsOpen(false);
                // Handle click action here
              }}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreateDropdown;