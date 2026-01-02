
import React from 'react';

const Footer: React.FC = () => (
  <footer className="bg-slate-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
      <div className="text-center md:text-left">
        <div className="text-white font-bold text-2xl mb-2 flex items-center justify-center md:justify-start gap-2">
          <i className="fa-solid fa-bolt-lightning text-indigo-400"></i>
          VisionScan AI
        </div>
        <p className="max-w-xs mx-auto md:mx-0 text-sm">
          The world's most powerful, completely client-side, AI-driven document suite. Secure, private, and blazing fast.
        </p>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
        <div>
          <h4 className="text-white font-bold mb-4">Product</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-white">Features</a></li>
            <li><a href="#" className="hover:text-white">Pricing</a></li>
            <li><a href="#" className="hover:text-white">Enterprise</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Company</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-white">About Us</a></li>
            <li><a href="#" className="hover:text-white">Careers</a></li>
            <li><a href="#" className="hover:text-white">Contact</a></li>
          </ul>
        </div>
        <div className="hidden sm:block">
          <h4 className="text-white font-bold mb-4">Legal</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-white">Privacy</a></li>
            <li><a href="#" className="hover:text-white">Terms</a></li>
            <li><a href="#" className="hover:text-white">Security</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div className="mt-12 pt-8 border-t border-slate-800 text-center text-xs">
      &copy; {new Date().getFullYear()} VisionScan AI (Multimillion Corp). All rights reserved.
    </div>
  </footer>
);

export default Footer;
