import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/apiClient';
import { ItemCard } from '../components/ItemCard';
import {
  Search,
  Filter,
  Calendar,
  MapPin,
  Tag,
  X,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export const BrowsePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters state from URL or defaults
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [place, setPlace] = useState(searchParams.get('place') || '');
  const [dateFrom, setDateFrom] = useState(searchParams.get('dateFrom') || '');
  const [dateTo, setDateTo] = useState(searchParams.get('dateTo') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const categories = [
    'All',
    'Electronics',
    'ID & Cards',
    'Books & Stationery',
    'Clothing & Bags',
    'Keys & Locks',
    'Accessories',
    'Documents',
    'Other',
  ];

  const campusPlaces = [
    'All Campus Locations',
    'Main Library 2nd Floor',
    'Student Cafeteria',
    'Sports Complex',
    'Engineering Quad',
    'Lecture Hall B',
    'Science Block',
    'Hostel Mess',
  ];

  // Fetch items whenever filters change
  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (type !== 'all') params.set('type', type);
      if (category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      if (place && place !== 'All Campus Locations') params.set('place', place);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      if (status !== 'all') params.set('status', status);

      const res = await api.get(`/items?${params.toString()}`);
      setItems(res.items || []);
      setTotalCount(res.total || 0);

      // Keep URL params synchronized
      setSearchParams(params, { replace: true });
    } catch (err) {
      console.error('Failed to load items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [type, category, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleClearFilters = () => {
    setType('all');
    setCategory('All');
    setSearch('');
    setPlace('');
    setDateFrom('');
    setDateTo('');
    setStatus('all');
    setSearchParams({}, { replace: true });
    setTimeout(fetchItems, 0);
  };

  const hasActiveFilters =
    type !== 'all' ||
    category !== 'All' ||
    search ||
    (place && place !== 'All Campus Locations') ||
    dateFrom ||
    dateTo ||
    status !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Type Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Lost & Found Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse active posts, search campus locations, or filter by date and item categories.
          </p>
        </div>

        {/* Type Toggle Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-slate-200/80 border border-slate-300/60 self-start md:self-auto">
          <button
            onClick={() => setType('all')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              type === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setType('lost')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              type === 'lost'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lost Only
          </button>
          <button
            onClick={() => setType('found')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              type === 'found'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Found Only
          </button>
        </div>
      </div>

      {/* Search and Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords (e.g. AirPods, ID Card, Blue Lanyard, Calculator)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </form>

        {/* Detailed Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
              <Tag className="w-3 h-3 text-slate-400" />
              <span>Category</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs py-2 px-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Place */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span>Campus Location</span>
            </label>
            <input
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchItems()}
              placeholder="e.g. Library, Cafeteria"
              className="w-full text-xs py-2 px-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Date From */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>Date From</span>
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full text-xs py-2 px-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>Date To</span>
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full text-xs py-2 px-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Filter Badges & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Status:</span>
            <button
              onClick={() => setStatus('all')}
              className={`px-2 py-0.5 rounded ${
                status === 'all' ? 'bg-slate-800 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatus('open')}
              className={`px-2 py-0.5 rounded ${
                status === 'open' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Open
            </button>
            <button
              onClick={() => setStatus('claimed')}
              className={`px-2 py-0.5 rounded ${
                status === 'claimed' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Claimed
            </button>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center space-x-1 text-xs text-rose-600 hover:text-rose-700 font-semibold"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
        <div>
          Showing <span className="font-bold text-slate-800">{items.length}</span> of{' '}
          <span className="font-bold text-slate-800">{totalCount}</span> campus items
        </div>
        <button
          onClick={fetchItems}
          className="flex items-center space-x-1 text-slate-600 hover:text-blue-600 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-72 bg-slate-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No items match your criteria</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try broadening your search keyword, selecting a different campus location, or expanding the date range.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold text-xs rounded-xl transition"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
