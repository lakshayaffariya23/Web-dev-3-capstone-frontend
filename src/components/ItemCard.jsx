import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, Sparkles, User, CheckCircle2 } from 'lucide-react';

export const ItemCard = ({ item, isMatchCard = false, matchScore, matchReasons }) => {
  const isLost = item.type === 'lost';
  const isClaimed = item.status === 'claimed';

  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Fallback image based on category
  const defaultImages = {
    Electronics: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
    'ID & Cards': 'https://images.unsplash.com/photo-1589330694653-dad6bc0140af?w=500&auto=format&fit=crop&q=60',
    'Books & Stationery': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60',
    'Clothing & Bags': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60',
    'Keys & Locks': 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=60',
    Accessories: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    Documents: 'https://images.unsplash.com/photo-1583521214690-73421a1829a9?w=500&auto=format&fit=crop&q=60',
    Other: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=500&auto=format&fit=crop&q=60',
  };

  const imageSrc = item.photoUrl || defaultImages[item.category] || defaultImages.Other;

  return (
    <div
      className={`group relative bg-white rounded-2xl border transition-all duration-300 hover:shadow-lg flex flex-col overflow-hidden ${
        isMatchCard
          ? 'border-indigo-300 bg-gradient-to-b from-indigo-50/40 to-white shadow-indigo-100'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top Banner / Image */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={imageSrc}
          alt={item.title}
          onError={(e) => {
            e.target.src = defaultImages[item.category] || defaultImages.Other;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Type Badge: Lost (red/coral) or Found (emerald/teal) */}
        <div className="absolute top-3 left-3 flex items-center space-x-1.5">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${
              isLost
                ? 'bg-rose-500 text-white'
                : 'bg-emerald-600 text-white'
            }`}
          >
            {item.type}
          </span>

          {isClaimed && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/80 backdrop-blur text-white flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Claimed</span>
            </span>
          )}
        </div>

        {/* Possible Match Score Badge if applicable */}
        {matchScore && (
          <div className="absolute top-3 right-3 bg-indigo-600/90 backdrop-blur text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{matchScore}% Match</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Category & Status */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 font-medium text-slate-700">
            <Tag className="w-3 h-3 text-slate-500" />
            <span>{item.category}</span>
          </span>
          <span className="flex items-center space-x-1 text-slate-500">
            <Calendar className="w-3 h-3" />
            <span>{formattedDate}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
          {item.title}
        </h3>

        {/* Description */}
        <p className="text-slate-600 text-xs mt-1.5 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {/* Location */}
        <div className="mt-3 flex items-center space-x-1 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{item.place}</span>
        </div>

        {/* Match Reasons Pill (For Unique Twist) */}
        {matchReasons && matchReasons.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-indigo-100 text-[11px] text-indigo-700 space-y-0.5">
            <div className="font-semibold flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span>Match Highlights:</span>
            </div>
            <p className="text-indigo-900/70 truncate">{matchReasons[0]}</p>
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500">
            <User className="w-3 h-3 text-slate-400" />
            <span className="truncate max-w-[120px]">{item.reportedBy?.name || 'Campus Student'}</span>
          </div>

          <Link
            to={`/items/${item._id}`}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5"
          >
            <span>View Details</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
