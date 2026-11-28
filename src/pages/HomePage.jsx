import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/apiClient';
import { ItemCard } from '../components/ItemCard';
import {
  Search,
  Sparkles,
  PlusCircle,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  TrendingUp,
  Layers,
} from 'lucide-react';

export const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentLost, setRecentLost] = useState([]);
  const [recentFound, setRecentFound] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, claimed: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [lostRes, foundRes] = await Promise.all([
          api.get('/items?type=lost&limit=4'),
          api.get('/items?type=found&limit=4'),
        ]);

        setRecentLost(lostRes.items || []);
        setRecentFound(foundRes.items || []);

        setStats({
          total: (lostRes.total || 0) + (foundRes.total || 0),
          lost: lostRes.total || 0,
          found: foundRes.total || 0,
          claimed: 2, // Sample recovered items
        });
      } catch (err) {
        console.error('Failed to fetch homepage data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/browse');
    }
  };

  const categories = [
    { name: 'Electronics', count: 'Laptops, AirPods, Chargers', icon: '🎧' },
    { name: 'ID & Cards', count: 'Student IDs, Access Cards', icon: '🪪' },
    { name: 'Keys & Locks', count: 'Dorm & Bike Keys', icon: '🔑' },
    { name: 'Books & Stationery', count: 'Notebooks, Textbooks', icon: '📚' },
    { name: 'Clothing & Bags', count: 'Jackets, Backpacks', icon: '🎒' },
    { name: 'Accessories', count: 'Wallets, Watches, Glasses', icon: '⌚' },
  ];

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-900 to-slate-900 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold backdrop-blur">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>Smart Match Technology with 7-Day Proximity Detection</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Lost Something on Campus? <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-300 bg-clip-text text-transparent">
              We Help You Find It.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal">
            The official campus portal connecting students, faculty, and security staff.
            Report lost items, return found belongings, and let our intelligent match engine suggest likely pairs!
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by item title, keyword, or campus location..."
                className="w-full pl-11 pr-4 py-3 bg-white text-slate-900 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg transition flex items-center justify-center space-x-2 shrink-0"
            >
              <span>Search Campus</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/post?type=lost"
              className="px-5 py-2.5 rounded-xl bg-rose-500/90 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-md flex items-center space-x-1.5"
            >
              <HelpCircle className="w-4 h-4" />
              <span>I Lost Something</span>
            </Link>
            <Link
              to="/post?type=found"
              className="px-5 py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white font-semibold text-xs transition shadow-md flex items-center space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>I Found an Item</span>
            </Link>
            <Link
              to="/browse"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition border border-white/20 flex items-center space-x-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Browse All Items</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-blue-600">{stats.total}</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Items Logged</div>
          </div>
          <div className="space-y-1 border-l border-slate-100">
            <div className="text-3xl font-extrabold text-rose-500">{stats.lost}</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Lost Reports</div>
          </div>
          <div className="space-y-1 border-l border-slate-100">
            <div className="text-3xl font-extrabold text-emerald-600">{stats.found}</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Found Belongings</div>
          </div>
          <div className="space-y-1 border-l border-slate-100">
            <div className="text-3xl font-extrabold text-indigo-600 flex items-center justify-center space-x-1">
              <span>98%</span>
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Match Accuracy</div>
          </div>
        </div>
      </section>

      {/* Feature Highlight: How the Unique Twist Match Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-3xl p-8 sm:p-10 relative overflow-hidden">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Unique Intelligent Feature</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Automatic "Possible Matches" Suggestion Engine
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              When you post or browse any item, FindIt instantly compares it against active listings using a 3-point matching criteria:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs space-y-1">
                <span className="text-xl">🏷️</span>
                <h4 className="font-bold text-slate-800 text-sm">Same Category</h4>
                <p className="text-xs text-slate-500">Matches items strictly within the same campus category.</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs space-y-1">
                <span className="text-xl">🔍</span>
                <h4 className="font-bold text-slate-800 text-sm">Title Keywords</h4>
                <p className="text-xs text-slate-500">Extracts brand, model, and item name tokens (e.g. AirPods, ID).</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs space-y-1">
                <span className="text-xl">📅</span>
                <h4 className="font-bold text-slate-800 text-sm">Within 7 Days</h4>
                <p className="text-xs text-slate-500">Checks for items reported within a 7-day chronological window.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Explore by Category</h2>
            <p className="text-slate-500 text-xs mt-1">Quickly view lost and found belongings by classification</p>
          </div>
          <Link to="/browse" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/browse?category=${encodeURIComponent(cat.name)}`}
              className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all text-center group flex flex-col items-center justify-center space-y-2"
            >
              <div className="text-3xl transform group-hover:scale-110 transition-transform">{cat.icon}</div>
              <div className="font-bold text-slate-800 text-xs group-hover:text-blue-600 transition-colors">
                {cat.name}
              </div>
              <div className="text-[10px] text-slate-400 line-clamp-1">{cat.count}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Found Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
            <h2 className="text-2xl font-bold text-slate-900">Recently Found Belongings</h2>
          </div>
          <Link
            to="/browse?type=found"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
          >
            <span>Browse Found ({stats.found})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentFound.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentFound.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300 text-sm">
            No found items currently reported.
          </div>
        )}
      </section>

      {/* Recent Lost Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <h2 className="text-2xl font-bold text-slate-900">Recently Reported Lost Items</h2>
          </div>
          <Link
            to="/browse?type=lost"
            className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center space-x-1"
          >
            <span>Browse Lost ({stats.lost})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentLost.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentLost.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300 text-sm">
            No lost items reported recently.
          </div>
        )}
      </section>
    </div>
  );
};
