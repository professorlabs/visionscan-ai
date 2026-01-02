
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TOOLS } from '../constants';

const Navbar: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const filteredTools = TOOLS.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <i className="fa-solid fa-bolt-lightning text-xl"></i>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight hidden sm:block">
              VisionScan <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search AI tools..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-3 text-gray-400 text-sm"></i>
            
            {searchQuery && (
              <div className="absolute top-12 left-0 w-full bg-white shadow-2xl rounded-2xl border border-gray-100 overflow-hidden max-h-96 overflow-y-auto">
                {filteredTools.map(tool => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      navigate(`/tool/${tool.id}`);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center space-x-3"
                  >
                    <i className={`fa-solid ${tool.icon} text-indigo-600`}></i>
                    <div>
                      <div className="font-semibold text-sm">{tool.name}</div>
                      <div className="text-xs text-gray-500">{tool.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-sm font-semibold text-gray-600 hover:text-indigo-600 transition-colors">
              All Tools
            </Link>
            <button className="hidden sm:block px-5 py-2 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-indigo-600 transition-all shadow-md">
              Upgrade
            </button>
            <button 
              className="md:hidden text-gray-600"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
            >
              <i className={`fa-solid ${isSearchOpen ? 'fa-xmark' : 'fa-magnifying-glass'} text-xl`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <div className="md:hidden px-4 pb-4 bg-white border-b border-gray-100">
           <input
              type="text"
              placeholder="Search tools..."
              className="w-full pl-10 pr-4 py-3 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <div className="mt-2 max-h-60 overflow-y-auto">
                {filteredTools.map(tool => (
                  <Link
                    key={tool.id}
                    to={`/tool/${tool.id}`}
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center space-x-3 py-3 border-b border-gray-50 last:border-0"
                  >
                    <i className={`fa-solid ${tool.icon} text-indigo-600`}></i>
                    <span className="font-medium text-slate-800">{tool.name}</span>
                  </Link>
                ))}
              </div>
            )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
