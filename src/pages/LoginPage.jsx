import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, ShieldAlert, Sparkles, AlertCircle, UserCheck } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide email and password');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate('/browse');
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Buttons
  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-md">
          <LogIn className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Campus Portal Login
        </h1>
        <p className="text-xs text-slate-500">
          Enter your university student or security staff account credentials.
        </p>
      </div>

      {/* Demo Credentials Quick-Fill Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 p-4 rounded-2xl space-y-2.5">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-900">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Quick Demo Logins (Click to Autofill):</span>
        </div>
        <div className="grid grid-cols-1 gap-2 text-xs">
          <button
            type="button"
            onClick={() => fillDemo('security@campus.edu', 'adminpassword123')}
            className="p-2 rounded-xl bg-white border border-amber-200 hover:bg-amber-50/50 text-left transition flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-amber-900">🛡️ Campus Security Staff (Admin)</span>
              <div className="text-[11px] text-slate-500">security@campus.edu</div>
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
              Fill
            </span>
          </button>

          <button
            type="button"
            onClick={() => fillDemo('alex@student.campus.edu', 'password123')}
            className="p-2 rounded-xl bg-white border border-blue-200 hover:bg-blue-50/50 text-left transition flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-blue-900">🎓 Alex Johnson (Student - Lost AirPods)</span>
              <div className="text-[11px] text-slate-500">alex@student.campus.edu</div>
            </div>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
              Fill
            </span>
          </button>

          <button
            type="button"
            onClick={() => fillDemo('sophia@student.campus.edu', 'password123')}
            className="p-2 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50/50 text-left transition flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-emerald-900">🎓 Sophia Martinez (Student - Found AirPods)</span>
              <div className="text-[11px] text-slate-500">sophia@student.campus.edu</div>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
              Fill
            </span>
          </button>
        </div>
      </div>

      {/* Main Login Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Campus Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@campus.edu"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
        >
          {loading ? 'Logging In...' : 'Sign In'}
        </button>

        <div className="text-center text-xs text-slate-500 pt-2">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700">
            Create Campus Account
          </Link>
        </div>
      </form>
    </div>
  );
};
