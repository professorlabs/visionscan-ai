
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TOOLS } from '../constants';

const Dashboard: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'All' | 'Scan' | 'PDF' | 'Edit' | 'Utility'>('All');

  const categories = ['All', 'Scan', 'PDF', 'Edit', 'Utility'];
  const filteredTools = activeCategory === 'All' 
    ? TOOLS 
    : TOOLS.filter(t => t.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16 fade-in">
        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
          Professional <span className="text-indigo-600">AI-Driven</span> Document Suite.
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          Enterprise-grade tools running entirely in your browser. 
          Zero uploads, total privacy, multimillion-dollar performance.
        </p>
        
        <div className="flex flex-wrap justify-center gap-3 no-scrollbar overflow-x-auto pb-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={`px-6 py-2 rounded-[8px] text-sm font-bold transition-all ${
                activeCategory === cat 
                ? 'bg-slate-900 text-white shadow-xl scale-105' 
                : 'bg-white text-gray-500 border border-gray-200 hover:border-indigo-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTools.map((tool) => (
          <Link
            key={tool.id}
            to={`/tool/${tool.id}`}
            className="group relative bg-white rounded-[8px] p-8 border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col h-full"
          >
            {tool.isAI && (
              <span className="absolute top-6 right-6 px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-[8px] flex items-center gap-1">
                <i className="fa-solid fa-microchip"></i> AI Driven
              </span>
            )}
            <div className={`w-14 h-14 rounded-[8px] flex items-center justify-center text-2xl mb-6 transition-colors ${
              tool.isAI ? 'bg-indigo-600 text-white shadow-indigo-100 shadow-xl' : 'bg-gray-100 text-slate-700'
            } group-hover:bg-indigo-600 group-hover:text-white`}>
              <i className={`fa-solid ${tool.icon}`}></i>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">
              {tool.name}
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed flex-grow">
              {tool.description}
            </p>
            <div className="mt-6 flex items-center text-sm font-bold text-indigo-600">
              Open Tool <i className="fa-solid fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
