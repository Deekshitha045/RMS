import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Button, Panel, SectionTitle, ActionCard } from '../components/ui';
import {
  FileText,
  IndianRupee,
  Activity,
  PlusCircle,
  Search,
  Upload
} from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function DashboardPage() {
  const [summary, setSummary] = useState({ recentTransactions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api.get('/dashboard/summary').then((response) => {
      if (alive) {
        setSummary(response.data);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-12">
      <SectionTitle
        title="Dashboard Overview"
        description="Monitor school finances and manage administrative tasks from one central dashboard."
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" as={Link} to="/fee-form" className="h-11 px-6">New Fee Receipt</Button>
            <Button as={Link} to="/salary-form" className="h-11 px-6">New Salary Receipt</Button>
          </div>
        }
      />

      <div className="grid gap-8 sm:grid-cols-3">
        <Panel className="relative">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/50">
              <FileText size={20} strokeWidth={1.5} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/80">Total Receipts</p>
          </div>
          <div className="text-4xl font-bold text-slate-900 tracking-tight">
            {loading ? '...' : money(summary.totalReceiptsGenerated)}
          </div>
        </Panel>

        <Panel className="relative shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100/50">
              <IndianRupee size={20} strokeWidth={1.5} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/80">Fees Collected</p>
          </div>
          <div className="text-4xl font-bold text-slate-900 tracking-tight">
            {loading ? '...' : `₹ ${money(summary.totalFeesCollected)}`}
          </div>
        </Panel>

        <Panel className="relative shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-100/50">
              <Activity size={20} strokeWidth={1.5} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/80">Recent Activity</p>
          </div>
          <div className="text-4xl font-bold text-slate-900 tracking-tight">
            {loading ? '...' : money(summary.recentTransactions?.length || 0)}
          </div>
        </Panel>
      </div>

      <section>
        <div className="flex items-center gap-4 mb-8">
          <div className="h-8 w-1 bg-purple-600 rounded-full shadow-sm"></div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Fee Management</h2>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <ActionCard to="/fee-form" title="Create Fee Receipt" description="Generate a new digital receipt for student fees." icon={PlusCircle} />
          <ActionCard to="/fees" title="View Fee Receipts" description="Search and browse previously issued fee receipts." icon={Search} />
        </div>
      </section>

      <section>
        <div className="flex items-center gap-4 mb-8">
          <div className="h-8 w-1 bg-amber-500 rounded-full shadow-sm"></div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Salary Management</h2>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <ActionCard to="/salary/upload" title="Bulk Upload (Excel)" description="Process multiple receipts from Excel." icon={Upload} />
          <ActionCard to="/salary-form" title="Create Salary Receipt" description="Generate a single staff salary receipt." icon={PlusCircle} />
          <ActionCard to="/salary/list" title="View Salary Records" description="Download staff payroll history." icon={Search} />
        </div>
      </section>
    </div>
  );
}