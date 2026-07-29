import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Users, GraduationCap, Calendar, CreditCard } from 'lucide-react';
import OnlinePaymentModal from '../../components/OnlinePaymentModal';

export default function MyChildrenPage() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const res = await api.get('/parent/children');
      setChildren(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-purple-600" /> My Children
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Detailed profile and academic year financial details for linked students.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading student accounts...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {children.map((child) => (
            <div key={child.student_id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-700 text-white font-bold flex items-center justify-center text-xl shadow-lg shadow-purple-500/20">
                  {child.name ? child.name[0] : 'S'}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{child.name}</h3>
                  <p className="text-xs text-slate-500">Admission No: {child.admission_no}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-lg">
                    Class {child.class} - Sec {child.section || 'A'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block">Academic Year</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{child.academic_year || '2026-2027'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Roll Number</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{child.roll_no || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Assigned Fee</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">₹{(child.total_assigned || 0).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Pending Fee</span>
                  <span className={`font-bold ${child.total_pending > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
                    ₹{(child.total_pending || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedChild(child);
                    setPaymentModalOpen(true);
                  }}
                  className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" /> Pay Fee Online
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <OnlinePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        student={selectedChild}
        onSuccess={fetchChildren}
      />
    </div>
  );
}
