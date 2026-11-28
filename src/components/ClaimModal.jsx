import React, { useState } from 'react';
import { api } from '../api/apiClient';
import { X, ShieldAlert, CheckCircle2, Phone, FileText } from 'lucide-react';

export const ClaimModal = ({ item, isOpen, onClose, onClaimSubmitted }) => {
  const [proof, setProof] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!proof.trim() || !contactPhone.trim()) {
      setError('Please provide both ownership proof details and contact phone number');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post('/claims', {
        itemId: item._id,
        proof: proof.trim(),
        contactPhone: contactPhone.trim(),
      });

      setSuccess(true);
      setTimeout(() => {
        onClaimSubmitted(data.claim);
        onClose();
        setSuccess(false);
        setProof('');
        setContactPhone('');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit claim. You may have already claimed this item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold">Claim Item: {item.title}</h3>
            <p className="text-blue-100 text-xs mt-1">
              Provide verifiable proof so the finder can confirm your ownership.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-800">Claim Submitted!</h4>
              <p className="text-sm text-slate-600 max-w-xs mx-auto">
                The finder will review your details and contact you or approve your claim.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-semibold text-slate-700">What constitutes strong proof?</div>
                <p className="text-slate-500">
                  Examples: Device serial number / IMEI, wallpaper description, stickers, engraving, exact contents inside, or matching receipts.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Detailed Proof of Ownership *</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  placeholder="Describe unique identifying marks, contents, lock screen photo, serial numbers, or stickers that prove this item belongs to you..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-slate-400"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Your Contact Phone Number *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 (555) 012-3456"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-slate-400"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-md transition"
                >
                  {submitting ? 'Submitting Claim...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
