import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import { ShieldCheck, Lock, Activity, Eye } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0 });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ module: '' });

  useEffect(() => {
    fetchLogs();
  }, [pagination.page, pagination.limit, filters, search]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        module: filters.module
      }).toString();

      const res = await api.get(`/audit-logs?${queryParams}`);
      setLogs(res.data.data || []);
      setPagination((prev) => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'User & Role',
      key: 'user_name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
            <ShieldCheck size={16} />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-xs block">{row.user_name}</span>
            <span className="text-[10px] font-extrabold text-purple-600 uppercase">{row.user_role}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Action Performed',
      key: 'action',
      render: (row) => (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 font-mono text-[11px] font-bold text-slate-800">
          {row.action}
        </span>
      )
    },
    {
      header: 'Module',
      key: 'module',
      render: (row) => <span className="text-xs font-semibold text-slate-600">{row.module}</span>
    },
    {
      header: 'Record Ref',
      key: 'record_ref',
      render: (row) => <span className="text-xs font-semibold text-slate-800">{row.record_ref || 'N/A'}</span>
    },
    {
      header: 'Timestamp',
      key: 'created_at',
      render: (row) => (
        <span className="text-[11px] font-semibold text-slate-500">
          {new Date(row.created_at).toLocaleString()}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Audit Trail & Security Logs</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold flex items-center gap-1">
              <Lock size={12} /> Read-Only
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Immutable system logs tracking financial edits, cancellations, refunds, user logins, and settings changes.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        isLoading={loading}
        totalItems={pagination.total}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        onSearchChange={(q) => setSearch(q)}
        searchPlaceholder="Search audit logs by user, action, module, reference..."
        filters={[
          {
            key: 'module',
            label: 'All Modules',
            options: [
              { label: 'Fee Management', value: 'Fees' },
              { label: 'Salary Management', value: 'Salary' },
              { label: 'User Management', value: 'Users' },
              { label: 'Settings', value: 'Settings' }
            ]
          }
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
      />
    </div>
  );
}
