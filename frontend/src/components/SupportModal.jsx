import { useState } from 'react';
import { X, MessageSquare, Send, CheckCircle2 } from 'lucide-react';

export default function SupportModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: 'f7870c75-bc5a-4007-b73d-73cc2cc40142',
          name: form.name,
          email: form.email,
          subject: form.subject,
          message: form.message,
          from_name: 'School Receipt System Support'
        })
      });

      const result = await response.json();
      if (result.success) {
        setStatus('success');
        setTimeout(() => {
          onClose();
          setStatus('idle');
          setForm({ name: '', email: '', subject: '', message: '' });
        }, 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Web3Forms Error:', error);
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-[500px] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-purple-600 p-6 sm:p-8 text-white relative">
          <button 
            onClick={onClose}
            className="absolute right-6 top-6 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="flex items-start gap-4">
            <div className="bg-white/20 p-3 rounded-2xl">
              <MessageSquare size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Support Form</h2>
              <p className="text-purple-100 text-sm mt-1 font-medium">How can we help you today?</p>
            </div>
          </div>
        </div>

        {/* Content */}
        {status === 'success' ? (
          <div className="p-12 text-center space-y-4 animate-in zoom-in-95 duration-300">
            <div className="mx-auto w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Message Sent!</h3>
            <p className="text-slate-500 font-medium">Thank you for reaching out. We will get back to you shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-slate-700 ml-1">Organization Name</label>
                <input 
                  type="text" 
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Enter organization name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-slate-700 ml-1">Email Address</label>
                <input 
                  type="email" 
                  value={form.email}
                  onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="Enter your email"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[13px] font-bold text-slate-700 ml-1">Subject</label>
              <input 
                type="text" 
                value={form.subject}
                onChange={(e) => setForm(f => ({ ...f, subject: e.target.value }))}
                placeholder="Briefly describe your issue"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[13px] font-bold text-slate-700 ml-1">Message</label>
              <textarea 
                value={form.message}
                onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
                placeholder="Write your message here..."
                rows={4}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50 resize-none"
                required
              />
            </div>

            {status === 'error' && (
              <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl text-xs font-bold border border-rose-100 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-rose-600" />
                Failed to send message. Please try again.
              </div>
            )}

            <div className="flex items-center gap-4 pt-2">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-2xl transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={status === 'loading'}
                className="flex-[1.5] bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? 'Sending...' : <>Send Message <Send size={18} /></>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
