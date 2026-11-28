import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Users,
  Layers,
  Trash2,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Search,
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const { user, isAdmin } = useAuth();

  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('items'); // 'items' | 'users'
  const [loading, setLoading] = useState(true);

  // Search & filter for items in admin view
  const [searchFilter, setSearchFilter] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, itemsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/items?limit=100'),
        api.get('/admin/users'),
      ]);

      setStats(statsRes);
      setItems(itemsRes.items || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  // Handle Admin Removing Fake Post
  const handleRemoveFakePost = async (itemId, itemTitle) => {
    const reason = window.prompt(
      `Specify reason for removing fake post "${itemTitle}":`,
      'Spam / Fake lost item report'
    );
    if (!reason) return;

    try {
      await api.delete(`/admin/items/${itemId}`, { reason });
      alert('Post removed successfully by Security Staff.');
      setItems(items.filter((i) => i._id !== itemId));
      if (stats) {
        setStats({ ...stats, totalItems: stats.totalItems - 1 });
      }
    } catch (err) {
      alert(err.message || 'Failed to remove post');
    }
  };

  // Toggle user role (user <-> admin)
  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change role of this user to ${newRole}?`)) return;

    try {
      await api.patch(`/admin/users/${userId}/role`);
      setUsers(
        users.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      alert(err.message || 'Failed to update user role');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-rose-200 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-500">
          This portal section is restricted to Campus Security Staff and System Administrators with RBAC privileges.
        </p>
        <Link
          to="/"
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const filteredItems = items.filter(
    (i) =>
      i.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      i.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
      i.place.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span>Campus Security Staff Portal (RBAC Protected)</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Security Desk Administration
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Monitor reported campus belongings, audit user activity, and remove fake or inappropriate posts.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="self-start sm:self-auto flex items-center space-x-1.5 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Total Items</div>
            <div className="text-2xl font-black text-slate-900">{stats.totalItems}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Lost Items</div>
            <div className="text-2xl font-black text-rose-500">{stats.lostItems}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Found Items</div>
            <div className="text-2xl font-black text-emerald-600">{stats.foundItems}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Claimed</div>
            <div className="text-2xl font-black text-indigo-600">{stats.claimedItems}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Total Claims</div>
            <div className="text-2xl font-black text-slate-900">{stats.totalClaims}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="text-xs font-bold text-slate-400 uppercase">Campus Users</div>
            <div className="text-2xl font-black text-blue-600">{stats.totalUsers}</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-slate-200 flex space-x-6">
        <button
          onClick={() => setActiveTab('items')}
          className={`pb-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'items'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Manage Campus Posts ({items.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-xs font-bold transition border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Campus Users & Roles ({users.length})</span>
        </button>
      </div>

      {/* TAB 1: Items & Fake Post Removal */}
      {activeTab === 'items' && (
        <div className="space-y-4">
          {/* Quick Search */}
          <div className="max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter by title, place, or category..."
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Campus Location</th>
                    <th className="py-3 px-4">Reported By</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-semibold text-slate-900 max-w-xs">
                        <div className="truncate font-bold">{item.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {new Date(item.date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            item.type === 'lost'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.category}</td>
                      <td className="py-3 px-4 text-slate-600 truncate max-w-[150px]">
                        {item.place}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        <div>{item.reportedBy?.name || 'Unknown'}</div>
                        <div className="text-[10px] text-slate-400">{item.reportedBy?.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            item.status === 'claimed'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <Link
                          to={`/items/${item._id}`}
                          className="inline-flex items-center space-x-1 p-1 text-slate-500 hover:text-blue-600 transition"
                          title="View Item"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleRemoveFakePost(item._id, item.title)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] transition"
                          title="Remove Fake Post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Fake</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Users & Role Management */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Department / ID</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4 text-right">Role Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 text-slate-500">
                      {u.department} {u.studentId && `(${u.studentId})`}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role === 'admin' ? 'Security Staff (Admin)' : 'Student'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleRole(u._id, u.role)}
                        className="px-3 py-1 rounded-lg text-[11px] font-semibold border border-slate-300 hover:bg-slate-100 transition"
                      >
                        Switch to {u.role === 'admin' ? 'Student' : 'Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
