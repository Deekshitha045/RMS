import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import api from '../lib/api';
import { Button, Input, Panel, SectionTitle, Table } from '../components/ui';
import { Search, Filter, Download, Plus, Upload, ChevronLeft, ChevronRight, FileText, IndianRupee, Activity, FileSpreadsheet, Edit3, Share2, Mail, MessageCircle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function SalaryListPage() {
  const [data, setData] = useState({ data: [], pagination: { page: 1, pages: 1 } });
  const [filters, setFilters] = useState({ search: '', month: '' });
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState({});
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [downloadingIds, setDownloadingIds] = useState(new Set());

  const downloadPdf = async (id) => {
    setDownloadingIds(prev => new Set(prev).add(id));
    try {
      const response = await api.get(`/salary/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `salary-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download PDF', err);
    } finally {
      setDownloadingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await api.get('/salary/export', { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `salary-receipts-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export Excel', err);
    }
  };

  const handleShare = async (id, receiptNo, employeeName) => {
    setDownloadingIds(prev => new Set(prev).add(id));
    try {
      const response = await api.get(`/salary/${id}/pdf`, { responseType: 'blob' });
      const file = new File([response.data], `salary-${receiptNo}.pdf`, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file]
        });
      } else {
        alert("Your browser doesn't support sharing files.");
      }
    } catch (err) {
      console.error('Error sharing:', err);
      alert("Failed to share the receipt.");
    } finally {
      setDownloadingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get('/salary', { params: { ...filters, page, limit: 8 } });
      setData(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let alive = true;
    api.get('/dashboard/summary').then((response) => {
      if (alive) {
        setSummary(response.data);
        setSummaryLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      load(1);
    }, 300);

    return () => clearTimeout(handler);
  }, [filters]);

  const columns = [
    { key: 'receipt_no', label: 'Receipt No' },
    { key: 'employee_name', label: 'Employee' },
    { key: 'employee_id', label: 'Employee ID' },
    { key: 'month', label: 'Month' },
    { key: 'net_salary', label: 'Net Salary' },
    { key: 'actions', label: 'Actions' }
  ];

  const rows = data.data.map((row, idx) => (
    <tr key={row.id} className={clsx('transition-colors hover:bg-fuchsia-50/10', idx % 2 === 1 ? 'bg-fuchsia-50/5' : 'bg-white')}>
      <td className="px-8 py-5 font-bold text-fuchsia-600">{row.receipt_no}</td>
      <td className="px-8 py-5 font-semibold text-slate-700">{row.employee_name}</td>
      <td className="px-8 py-5 text-slate-500 font-medium">{row.employee_id}</td>
      <td className="px-8 py-5 text-slate-500 font-medium">{row.month}</td>
      <td className="px-8 py-5 font-bold text-slate-900">₹ {money(row.net_salary)}</td>
      <td className="px-8 py-5">
        <div className="flex gap-2 relative">
          <Link 
            to={`/salary/edit/${row.id}`}
            className="p-2.5 rounded-[14px] border border-slate-100 bg-white text-slate-400 hover:text-fuchsia-600 hover:border-fuchsia-100 transition-all shadow-sm"
          >
            <Edit3 size={16} />
          </Link>
          <button 
            onClick={() => downloadPdf(row.id)}
            disabled={downloadingIds.has(row.id)}
            className={clsx("p-2.5 rounded-[14px] border border-slate-100 bg-white text-slate-400 hover:text-fuchsia-600 hover:border-fuchsia-100 transition-all shadow-sm", downloadingIds.has(row.id) && "opacity-50 cursor-not-allowed")}
          >
            {downloadingIds.has(row.id) ? <Activity size={16} className="animate-spin" /> : <Download size={16} />}
          </button>
          
          <button 
            onClick={() => handleShare(row.id, row.receipt_no, row.employee_name)}
            disabled={downloadingIds.has(row.id)}
            className={clsx("p-2.5 rounded-[14px] border border-slate-100 bg-white text-slate-400 hover:text-fuchsia-600 hover:border-fuchsia-100 transition-all shadow-sm", downloadingIds.has(row.id) && "opacity-50 cursor-not-allowed")}
          >
            {downloadingIds.has(row.id) ? <Activity size={16} className="animate-spin" /> : <Share2 size={16} />}
          </button>
        </div>
      </td>
    </tr>
  ));

  return (
    <div className="space-y-10">
      <SectionTitle
        eyebrow="Salary module"
        title="Salary receipts"
        description="Search salary records and download individual PDFs. Bulk batches can be processed from the upload module."
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={exportToExcel} className="gap-2">
              <FileSpreadsheet size={18} />
              Export Excel
            </Button>
            <Button variant="primary" as={Link} to="/salary-form" className="gap-2">
              <Plus size={18} />
              New Receipt
            </Button>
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
            {summaryLoading ? '...' : money(summary.totalSalaryReceipts)}
          </div>
        </Panel>

        <Panel className="relative shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100/50">
              <IndianRupee size={20} strokeWidth={1.5} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/80">Total Paid</p>
          </div>
          <div className="text-4xl font-bold text-slate-900 tracking-tight">
            {summaryLoading ? '...' : `₹ ${money(summary.totalSalaryPaid)}`}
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
            {summaryLoading ? '...' : money(summary.recentTransactions?.filter(t => t.type === 'salary').length || 0)}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr_auto] items-end">
          <Input 
            prefix={Search}
            placeholder="Search by employee name..."
            value={filters.search}
            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
          />
          <Input 
            placeholder="Month (e.g. April 2026)" 
            value={filters.month} 
            onChange={(e) => setFilters(f => ({ ...f, month: e.target.value }))} 
          />
          <Button className="w-full gap-2" onClick={() => load(1)}>
            <Filter size={18} />
            Apply Filters
          </Button>
        </div>
      </Panel>

      <div className="flex items-center justify-between pt-2 mb-6">
        <p className="text-sm font-extrabold text-slate-500">
          Page <span className="text-fuchsia-600">{data.pagination.page}</span> of {data.pagination.pages || 1}
        </p>
        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            size="sm"
            disabled={data.pagination.page <= 1} 
            onClick={() => load(data.pagination.page - 1)}
            className="gap-2 px-4"
          >
            <ChevronLeft size={18} />
            Previous
          </Button>
          <Button 
            variant="secondary" 
            size="sm"
            disabled={data.pagination.page >= data.pagination.pages} 
            onClick={() => load(data.pagination.page + 1)}
            className="gap-2 px-4 flex-row-reverse"
          >
            <ChevronRight size={18} />
            Next
          </Button>
        </div>
      </div>

      <div 
        key={data.pagination.page}
        className={clsx(
          "transition-all duration-300",
          loading ? "opacity-30" : "opacity-100 animate-in fade-in slide-in-from-right-4"
        )}
      >
        <Table columns={columns} rows={rows} emptyMessage={loading ? 'Loading records...' : 'No salary receipts found.'} />
      </div>
    </div>
  );
}