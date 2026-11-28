import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { ItemCard } from '../components/ItemCard';
import { ClaimModal } from '../components/ClaimModal';
import {
  MapPin,
  Calendar,
  Tag,
  User,
  ShieldAlert,
  Sparkles,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Share2,
  ArrowLeft,
  Mail,
  Phone,
  AlertTriangle,
} from 'lucide-react';

export const ItemDetailPage = () => {
  const { id } = useParams();
  const { user, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [possibleMatches, setPossibleMatches] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Claim modal state
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminReason, setAdminReason] = useState('');
  const [showAdminDeleteModal, setShowAdminDeleteModal] = useState(false);

  // Fetch item and matches
  const fetchItemData = async () => {
    try {
      setLoading(true);
      const data = await api.get(`/items/${id}`);
      setItem(data.item);
      setPossibleMatches(data.possibleMatches || []);

      // If owner or admin, also fetch claims for this item
      const isOwner = user && data.item.reportedBy?._id === user.id;
      if (user && (isOwner || isAdmin)) {
        try {
          const claimRes = await api.get(`/claims/item/${id}`);
          setClaims(claimRes.claims || []);
        } catch (e) {
          // Ignore if unpermitted
        }
      }
    } catch (err) {
      setError(err.message || 'Item not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemData();
  }, [id, user]);

  // Handle Approve / Reject Claim
  const handleUpdateClaimStatus = async (claimId, newStatus) => {
    setActionLoading(true);
    try {
      await api.patch(`/claims/${claimId}/status`, {
        status: newStatus,
        responseNote: newStatus === 'approved' ? 'Ownership verified and claim accepted.' : 'Ownership details could not be confirmed.',
      });
      // Refresh item and claims
      fetchItemData();
    } catch (err) {
      alert(err.message || 'Failed to update claim status');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Admin Remove Fake Post
  const handleAdminDelete = async () => {
    if (!adminReason.trim()) {
      alert('Please provide a reason for removing this fake post.');
      return;
    }

    try {
      await api.delete(`/admin/items/${id}`, { reason: adminReason });
      alert('Fake post removed successfully by Security Staff.');
      navigate('/browse');
    } catch (err) {
      alert(err.message || 'Failed to remove post');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-block animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
        <p className="text-slate-500 text-sm">Loading campus item details & match suggestions...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Item Not Found</h2>
        <p className="text-slate-500 text-sm">{error || 'This post may have been removed or claimed.'}</p>
        <Link
          to="/browse"
          className="inline-flex items-center space-x-1 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse</span>
        </Link>
      </div>
    );
  }

  const isOwner = user && item.reportedBy?._id === user.id;
  const isLost = item.type === 'lost';
  const isClaimed = item.status === 'claimed';

  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/browse"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse All Items</span>
        </Link>

        {isAdmin && (
          <button
            onClick={() => setShowAdminDeleteModal(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 transition"
          >
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Admin: Remove Fake Post</span>
          </button>
        )}
      </div>

      {/* Main Item Detail Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left Column: Image */}
        <div className="lg:col-span-5 bg-slate-100 relative min-h-[300px] lg:min-h-full">
          <img
            src={
              item.photoUrl ||
              'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=60'
            }
            alt={item.title}
            className="w-full h-full object-cover max-h-[420px] lg:max-h-full"
          />
          <div className="absolute top-4 left-4 flex gap-2">
            <span
              className={`px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-md ${
                isLost ? 'bg-rose-500' : 'bg-emerald-600'
              }`}
            >
              {item.type}
            </span>
            {isClaimed && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900/90 text-white backdrop-blur flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Claimed / Returned</span>
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Information & Actions */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category & Status */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                <Tag className="w-3.5 h-3.5 text-blue-600" />
                <span>{item.category}</span>
              </span>
              <span className="text-xs text-slate-400">
                Posted {new Date(item.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {item.title}
            </h1>

            <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
              {item.description}
            </p>

            {/* Key Information Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Location on Campus
                  </div>
                  <div className="text-xs font-bold text-slate-800">{item.place}</div>
                </div>
              </div>

              <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Date {isLost ? 'Lost' : 'Found'}
                  </div>
                  <div className="text-xs font-bold text-slate-800">{formattedDate}</div>
                </div>
              </div>
            </div>

            {/* Reporter Contact Info */}
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs space-y-1.5">
              <div className="font-bold text-blue-900 flex items-center space-x-1.5">
                <User className="w-4 h-4 text-blue-600" />
                <span>Reported By: {item.reportedBy?.name || 'Campus Student'}</span>
                {item.reportedBy?.role === 'admin' && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 font-bold">
                    Campus Security Staff
                  </span>
                )}
              </div>
              <div className="text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                {item.reportedBy?.department && (
                  <span>Dept: {item.reportedBy.department}</span>
                )}
                {item.contactInfo && (
                  <span className="font-medium text-slate-700">Contact: {item.contactInfo}</span>
                )}
              </div>
            </div>
          </div>

          {/* Action Button: Claim or Edit */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            {!isOwner && !isClaimed && (
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate('/login');
                  } else {
                    setIsClaimModalOpen(true);
                  }
                }}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center space-x-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Claim This Item</span>
              </button>
            )}

            {isOwner && (
              <div className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
                This is your posted item. You can review claims below.
              </div>
            )}

            {isClaimed && (
              <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4" />
                <span>This item has been officially claimed and verified.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* UNIQUE TWIST FEATURE: "Possible Matches" Suggestion Section */}
      <section className="bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 rounded-3xl border border-indigo-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Campus Match Engine</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Likely {isLost ? 'Found Matches' : 'Lost Matches'} for this Item
            </h2>
            <p className="text-xs text-slate-600">
              Filtered for <span className="font-bold text-indigo-900">{item.category}</span> with matching title keywords and reported within a 7-day date window.
            </p>
          </div>

          <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 shadow-2xs self-start sm:self-auto">
            {possibleMatches.length} Possible Match{possibleMatches.length === 1 ? '' : 'es'} Found
          </div>
        </div>

        {possibleMatches.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {possibleMatches.map(({ item: matchItem, matchScore, reasons }) => (
              <ItemCard
                key={matchItem._id}
                item={matchItem}
                isMatchCard={true}
                matchScore={matchScore}
                matchReasons={reasons}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white/80 rounded-2xl border border-dashed border-indigo-200 space-y-2">
            <Sparkles className="w-8 h-8 text-indigo-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No Immediate Matches Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Our system continuously runs matching checks whenever new {isLost ? 'found' : 'lost'} items are posted. You will be alerted when a match appears!
            </p>
          </div>
        )}
      </section>

      {/* Claims Management Section (Visible to Owner & Admin) */}
      {(isOwner || isAdmin) && (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-xl font-bold text-slate-900">
              Submitted Claims for this Item ({claims.length})
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Review ownership proofs provided by claimants. Approving a claim updates the item status to claimed.
            </p>
          </div>

          {claims.length > 0 ? (
            <div className="space-y-4">
              {claims.map((claim) => (
                <div
                  key={claim._id}
                  className={`p-5 rounded-2xl border transition ${
                    claim.status === 'approved'
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : claim.status === 'rejected'
                      ? 'border-slate-200 bg-slate-50/60 opacity-60'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800 text-sm">
                          Claimant: {claim.claimant?.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            claim.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : claim.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {claim.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center space-x-3">
                        <span className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{claim.contactPhone}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{claim.claimant?.email}</span>
                        </span>
                      </div>
                    </div>

                    {/* Actions: Approve / Reject (Only if status is pending) */}
                    {claim.status === 'pending' && (
                      <div className="flex items-center space-x-2">
                        <button
                          disabled={actionLoading}
                          onClick={() => handleUpdateClaimStatus(claim._id, 'approved')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve Claim</span>
                        </button>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleUpdateClaimStatus(claim._id, 'rejected')}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                    <span className="font-bold text-slate-700">Proof Provided: </span>
                    <span className="text-slate-600 whitespace-pre-line">{claim.proof}</span>
                  </div>

                  {claim.responseNote && (
                    <div className="mt-2 text-[11px] text-slate-500 italic">
                      Note: {claim.responseNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl">
              No claims submitted for this item yet.
            </div>
          )}
        </section>
      )}

      {/* Claim Submission Modal */}
      <ClaimModal
        item={item}
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
        onClaimSubmitted={() => {
          fetchItemData();
          alert('Claim submitted successfully! The finder will review your details.');
        }}
      />

      {/* Admin Delete Modal */}
      {showAdminDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-2 text-rose-600 font-bold text-base">
              <ShieldAlert className="w-5 h-5" />
              <span>Campus Security: Remove Fake Post</span>
            </div>
            <p className="text-xs text-slate-600">
              As an authorized Security Staff Admin, you can permanently delete fake or spam posts from the portal.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason for Removal *
              </label>
              <input
                type="text"
                value={adminReason}
                onChange={(e) => setAdminReason(e.target.value)}
                placeholder="e.g. Inappropriate photo, duplicate spam, fake lost report"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowAdminDeleteModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleAdminDelete}
                className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
              >
                Confirm Removal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
