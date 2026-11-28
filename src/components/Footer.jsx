import React from 'react';
import { Search, MapPin, Phone, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center space-x-2 text-white font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Search className="w-4 h-4" />
              </div>
              <span>FindIt – Campus Lost & Found</span>
            </div>
            <p className="text-slate-400 text-sm max-w-sm">
              The official centralized campus portal connecting students and campus security.
              Smart matching algorithms suggest likely matches for lost items based on category, title keywords, and 7-day date windows.
            </p>
            <div className="flex items-center space-x-2 text-xs text-blue-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Campus Security Staff & RBAC Protected</span>
            </div>
          </div>

          {/* Campus Office Location */}
          <div>
            <h4 className="text-white font-semibold mb-3">Campus Security Desk</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>Student Center Ground Floor, Room 102</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Emergency: ext. 911 / Desk: ext. 4200</span>
              </li>
              <li>Hours: Mon – Fri: 8:00 AM – 8:00 PM</li>
              <li>Sat – Sun: 10:00 AM – 4:00 PM</li>
            </ul>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-white font-semibold mb-3">Popular Categories</h4>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">Electronics</span>
              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">ID & Cards</span>
              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">Keys & Locks</span>
              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">Books</span>
              <span className="px-2 py-1 rounded bg-slate-800 text-slate-300">Clothing & Bags</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FindIt Campus Lost & Found. Built with Express, MongoDB, & React.</p>
          <div className="flex space-x-4 mt-2 sm:mt-0">
            <span>Privacy Policy</span>
            <span>Campus Safety Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
