import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { ItemCard } from '../components/ItemCard';
import {
  PlusCircle,
  HelpCircle,
  Sparkles,
  MapPin,
  Calendar,
  Tag,
  Image,
  Phone,
  FileText,
  AlertCircle,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';

export const PostItemPage = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [place, setPlace] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState(null);

  // Live match preview state
  const [liveMatches, setLiveMatches] = useState([]);
  const [checkingMatches, setCheckingMatches] = useState(false);

  // Pre-fill user contact info
  useEffect(() => {
    if (user && !contactInfo) {
      setContactInfo(user.phone || user.email || '');
    }
  }, [user]);

  // Live matching check debounced
  useEffect(() => {
    if (!title.trim() || title.trim().length < 3 || !category || !date) {
      setLiveMatches([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setCheckingMatches(true);
        const params = new URLSearchParams({
          type,
          category,
          title: title.trim(),
          date,
          place: place.trim(),
        });

        const res = await api.get(`/items/matches?${params.toString()}`);
        setLiveMatches(res.matches || []);
      } catch (err) {
        // Silently catch preview error
      } finally {
        setCheckingMatches(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [title, category, date, type, place]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !category || !place.trim() || !date || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        type,
        category,
        place: place.trim(),
        date,
        photoUrl: photoUrl.trim(),
        description: description.trim(),
        contactInfo: contactInfo.trim(),
      };

      const res = await api.post('/items', payload);
      setSuccessResult(res);
    } catch (err) {
      setError(err.message || 'Failed to post item');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    'Electronics',
    'ID & Cards',
    'Books & Stationery',
    'Clothing & Bags',
    'Keys & Locks',
    'Accessories',
    'Documents',
    'Other',
  ];

  const samplePhotoUrls = [
    { label: 'AirPods Pro', url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&auto=format&fit=crop&q=60' },
    { label: 'Student ID', url: 'https://images.unsplash.com/photo-1589330694653-dad6bc0140af?w=500&auto=format&fit=crop&q=60' },
    { label: 'Leather Wallet', url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=60' },
    { label: 'Backpack', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60' },
    { label: 'Calculator', url: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=500&auto=format&fit=crop&q=60' },
  ];

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
          <PlusCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign In Required</h2>
        <p className="text-xs text-slate-500">
          You must be logged in with your campus account to report a lost or found item.
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <Link
            to="/login"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-blue-700 transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  // Success Confirmation Screen
  if (successResult) {
    return (
      <div className="max-w-3xl mx-auto my-12 px-4 space-y-8 animate-in fade-in zoom-in-95">
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {type === 'lost' ? 'Lost Item Logged Successfully!' : 'Found Item Posted Successfully!'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Your report is live on the campus bulletin. Other students and campus security can now view and claim it.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <Link
              to={`/items/${successResult.item._id}`}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
            >
              View Your Post
            </Link>
            <button
              onClick={() => {
                setSuccessResult(null);
                setTitle('');
                setDescription('');
                setPlace('');
                setPhotoUrl('');
              }}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
            >
              Post Another Item
            </button>
          </div>
        </div>

        {/* Instant Possible Matches Found */}
        {successResult.possibleMatches && successResult.possibleMatches.length > 0 && (
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl border border-indigo-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center space-x-2 text-indigo-900 font-bold text-lg">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Instant Possible Matches ({successResult.possibleMatches.length})</span>
            </div>
            <p className="text-xs text-indigo-950/80">
              Our 7-day proximity engine found likely matching items reported nearby:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {successResult.possibleMatches.map(({ item: mItem, matchScore, reasons }) => (
                <ItemCard
                  key={mItem._id}
                  item={mItem}
                  isMatchCard={true}
                  matchScore={matchScore}
                  matchReasons={reasons}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Report Campus Lost or Found Item
        </h1>
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          Help our campus community reunite with their belongings. Our automatic match system will search active listings as you type!
        </p>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Item Type Toggle */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            I am reporting a:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`p-4 rounded-2xl border text-left transition flex items-center space-x-3 ${
                type === 'lost'
                  ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-500/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                  type === 'lost' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Lost Item</div>
                <div className="text-[11px] text-slate-500">I lost my personal belonging</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setType('found')}
              className={`p-4 rounded-2xl border text-left transition flex items-center space-x-3 ${
                type === 'found'
                  ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                  type === 'found' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Found Item</div>
                <div className="text-[11px] text-slate-500">I found someone else's item</div>
              </div>
            </button>
          </div>
        </div>

        {/* 2. Title & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Item Title / Keywords *</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Apple AirPods Pro in Black Silicone Case"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              <span>Category *</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. Location & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>Campus Place / Location *</span>
            </label>
            <input
              type="text"
              required
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="e.g. Main Library 2nd Floor, Cafeteria"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Date {type === 'lost' ? 'Lost' : 'Found'} *</span>
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 4. Photo URL with Presets */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
            <Image className="w-3.5 h-3.5 text-blue-600" />
            <span>Photo URL (Optional)</span>
          </label>
          <input
            type="url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://example.com/item-photo.jpg"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            <span>Quick Presets:</span>
            {samplePhotoUrls.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPhotoUrl(preset.url)}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Detailed Description *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe colors, model, brand, distinguishing scratches, tags, or contents inside..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-slate-400"
          ></textarea>
        </div>

        {/* 6. Contact Info */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
            <Phone className="w-3.5 h-3.5 text-blue-600" />
            <span>Your Contact Information (Email or Campus Phone)</span>
          </label>
          <input
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder="e.g. alex@student.campus.edu or +1 555-012-3456"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* UNIQUE TWIST LIVE PREVIEW: Live Matches while filling out */}
        {liveMatches.length > 0 && (
          <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-indigo-900 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>
                  Possible Matches Detected ({liveMatches.length}): Check before posting!
                </span>
              </div>
              {checkingMatches && <span className="text-[11px] text-indigo-500 animate-pulse">Checking...</span>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {liveMatches.slice(0, 2).map(({ item: mItem, matchScore }) => (
                <div
                  key={mItem._id}
                  className="bg-white p-3 rounded-xl border border-indigo-100 flex items-center space-x-3"
                >
                  <img
                    src={mItem.photoUrl || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=100'}
                    alt={mItem.title}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <div className="font-bold text-slate-800 truncate">{mItem.title}</div>
                    <div className="text-[10px] text-slate-500">{mItem.place}</div>
                    <div className="text-[10px] font-semibold text-indigo-600">{matchScore}% Match Score</div>
                  </div>
                  <Link
                    to={`/items/${mItem._id}`}
                    target="_blank"
                    className="p-1.5 text-slate-400 hover:text-blue-600 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`px-8 py-3 rounded-xl font-bold text-xs text-white shadow-md transition flex items-center space-x-2 ${
              type === 'lost' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-700'
            } disabled:opacity-50`}
          >
            {loading ? (
              <span>Publishing...</span>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Publish {type === 'lost' ? 'Lost Item' : 'Found Item'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
