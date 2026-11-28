import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { ItemCard } from '../components/ItemCard';
import {
  Inbox,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  ExternalLink,
  Layers,
  Phone,
  Mail,
} from 'lucide-react';

export const MyDashboardPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'claims' | 'received'

  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [itemsRes, myClaimsRes, recClaimsRes] = await Promise.all([
        api.get(`/items?reportedBy=${user.id}`),
        api.get('/claims/my-submitted'),
        api.get('/claims/my-received'),
      ]);

      setMyItems(itemsRes.items || []);
      setMyClaims(myClaimsRes.claims || []);
      setReceivedClaims(recClaimsRes.claims || []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Handle Approve / Reject received claim
  const handleClaimStatusChange = async (claimId, status) => {
    try {
      await api.patch(`/claims/${claimId}/status`, {
        status,
        responseNote: status === 'approved' ? 'Claim verified and item released.' : 'Could not verify ownership.',
      });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to update claim');
    }
  };

  // Delete own item
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/items/${itemId}`);
      setMyItems(myItems.filter((i) => i._id !== itemId));
    } catch (err) {
      alert(err.message || 'Failed to delete item');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            My Campus Activity
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Logged in as <span className="font-bold text-slate-700">{user?.name}</span> ({user?.email})
          </p>
        </div>

        <Link
          to="/post"
          className="self-start sm:self-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          + Report Another Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6">
          <button
            onClick={() => setActiveTab('posts')}
            className={`pb-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'posts'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My Reported Items ({myItems.length})
          </button>

          <button
            onClick={() => setActiveTab('received')}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 ${
              activeTab === 'received'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Claims Received on My Items ({receivedClaims.length})</span>
            {receivedClaims.some((c) => c.status === 'pending') && (
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('claims')}
            className={`pb-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'claims'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My Submitted Claims ({myClaims.length})
          </button>
        </nav>
      </div>

      {/* Tab 1: My Reported Posts */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">Loading items...</div>
          ) : myItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {myItems.map((item) => (
                <div key={item._id} className="relative group">
                  <ItemCard item={item} />
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    title="Delete post"
                    className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-lg shadow-sm text-slate-500 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-2">
              <Layers className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No reported items yet</h3>
              <p className="text-xs text-slate-500">You haven't reported any lost or found items.</p>
              <Link
                to="/post"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold mt-2"
              >
                Post an Item
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Claims Received */}
      {activeTab === 'received' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">Loading claims...</div>
          ) : receivedClaims.length > 0 ? (
            <div className="space-y-3">
              {receivedClaims.map((claim) => (
                <div
                  key={claim._id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row justify-between gap-4"
                >
                  <div className="space-y-2 max-w-xl">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-sm">
                        Claim for: {claim.item?.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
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

                    <div className="text-xs text-slate-600">
                      <span className="font-semibold">From: </span>
                      {claim.claimant?.name} ({claim.claimant?.email}) • Phone: {claim.contactPhone}
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                      <span className="font-semibold">Proof of Ownership: </span>
                      {claim.proof}
                    </div>
                  </div>

                  {/* Actions */}
                  {claim.status === 'pending' ? (
                    <div className="flex sm:flex-col justify-end gap-2 shrink-0">
                      <button
                        onClick={() => handleClaimStatusChange(claim._id, 'approved')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Approve & Release</span>
                      </button>
                      <button
                        onClick={() => handleClaimStatusChange(claim._id, 'rejected')}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 self-center">
                      Resolved ({claim.status})
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
              No claims received on your posts yet.
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Submitted Claims */}
      {activeTab === 'claims' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">Loading submitted claims...</div>
          ) : myClaims.length > 0 ? (
            <div className="space-y-3">
              {myClaims.map((claim) => (
                <div
                  key={claim._id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-sm">
                        You claimed: {claim.item?.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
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

                    <div className="text-xs text-slate-500">
                      Finder / Reported by: {claim.finder?.name} ({claim.finder?.email})
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                      <span className="font-semibold">Your Proof: </span>
                      {claim.proof}
                    </div>

                    {claim.responseNote && (
                      <div className="text-xs text-blue-700 font-medium">
                        Finder Note: {claim.responseNote}
                      </div>
                    )}
                  </div>

                  {claim.item && (
                    <Link
                      to={`/items/${claim.item._id}`}
                      className="self-start sm:self-center px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center space-x-1"
                    >
                      <span>View Item</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
              You haven't submitted any claims for items.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
