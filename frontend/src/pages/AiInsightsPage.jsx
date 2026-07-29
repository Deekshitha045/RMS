import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Sparkles, AlertTriangle, Info, CheckCircle2, RefreshCw, HelpCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AiInsightsPage() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await api.get('/ai-insights');
      setInsights(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await api.post('/ai-insights/refresh');
      await fetchInsights();
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/ai-insights/${id}/status`, { status });
      setInsights(insights.filter(i => i.id !== id));
      if (selectedInsight?.id === id) setSelectedInsight(null);
    } catch (err) {
      console.error(err);
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'Critical':
        return <span className="px-3 py-1 bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 text-xs font-bold rounded-full">Critical</span>;
      case 'Warning':
        return <span className="px-3 py-1 bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 text-xs font-bold rounded-full">Warning</span>;
      case 'Attention':
        return <span className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-xs font-bold rounded-full">Attention</span>;
      case 'Positive':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold rounded-full">Positive</span>;
      default:
        return <span className="px-3 py-1 bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 text-xs font-bold rounded-full">Informational</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-purple-600 animate-pulse" /> AI-Based Financial Advisory Insights
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Explainable, deterministic financial observations calculated from live database records.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs rounded-2xl shadow-lg shadow-purple-500/20 transition flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Analyzing Data...' : 'Refresh Financial Engine'}
        </button>
      </div>

      {/* Advisory Disclaimer */}
      <div className="p-4 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50 rounded-2xl flex items-start gap-3 text-xs text-purple-900 dark:text-purple-200">
        <Info className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
        <div>
          <strong>System Advisory Disclaimer:</strong> Insights are generated from deterministic database algorithms and historical trend analysis. Every calculation is 100% explainable and should be reviewed by school administrators before taking executive financial decisions.
        </div>
      </div>

      {/* Insights List */}
      {loading ? (
        <div className="py-20 text-center text-slate-500">Generating financial insights...</div>
      ) : insights.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No active financial alerts or insights at this time. All metrics operating within normal ranges.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-purple-300 dark:hover:border-purple-800 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.category}</span>
                  {getSeverityBadge(item.severity)}
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{item.description}</p>
              </div>

              {item.recommended_action && (
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <strong className="text-purple-700 dark:text-purple-400 block mb-0.5">Recommended Action:</strong>
                  {item.recommended_action}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 text-xs">
                <button
                  onClick={() => setSelectedInsight(item)}
                  className="inline-flex items-center gap-1 font-semibold text-purple-700 dark:text-purple-400 hover:underline"
                >
                  <HelpCircle className="w-4 h-4" /> Why am I seeing this?
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStatus(item.id, 'Dismissed')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 rounded-lg transition"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Explainability Modal */}
      {selectedInsight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-600" /> Explainability Breakdown
              </h3>
              <button onClick={() => setSelectedInsight(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="text-slate-400 block font-semibold">Insight Rule Title</span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{selectedInsight.title}</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="text-slate-400 block font-semibold">Formula & Data Period</span>
                <p className="mt-1">{selectedInsight.explanation}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded-xl">
                  <span className="text-purple-600 dark:text-purple-300 block font-semibold">Current Value</span>
                  <span className="font-bold text-sm text-purple-900 dark:text-purple-100">{selectedInsight.current_value || '-'}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Comparison Basis</span>
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{selectedInsight.comparison_value || '-'}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedInsight(null)}
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium rounded-xl text-xs"
            >
              Close Breakdown
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
