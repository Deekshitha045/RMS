import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Download, Filter, ArrowUpDown } from 'lucide-react';

export default function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  totalItems = null,
  page = 1,
  limit = 10,
  onPageChange,
  onLimitChange,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters = [],
  activeFilters = {},
  onFilterChange,
  onExport,
  exportFileName = 'export',
  emptyMessage = 'No records found',
  emptySubtext = 'Try adjusting your search or filters.',
  renderMobileCard
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSearchInput = (e) => {
    const val = e.target.value;
    setLocalSearch(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  const filteredData = useMemo(() => {
    let result = [...data];

    if (!onSearchChange && localSearch.trim()) {
      const q = localSearch.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some(
          (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(q)
        )
      );
    }

    if (sortColumn) {
      result.sort((a, b) => {
        let valA = a[sortColumn] ?? '';
        let valB = b[sortColumn] ?? '';
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, localSearch, onSearchChange, sortColumn, sortDirection]);

  const handleSort = (key) => {
    if (!key) return;
    if (sortColumn === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const totalPages = Math.ceil((totalItems ?? filteredData.length) / limit) || 1;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all">
      {/* Table Header / Toolbar */}
      <div className="p-4 md:p-5 border-b border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-50/50">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={localSearch}
            onChange={handleSearchInput}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all"
          />
        </div>

        <div className="flex items-center flex-wrap gap-2.5 justify-end">
          {filters.map((f) => (
            <div key={f.key} className="relative">
              <select
                value={activeFilters[f.key] || ''}
                onChange={(e) => onFilterChange && onFilterChange(f.key, e.target.value)}
                className="appearance-none pl-3 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 cursor-pointer transition-all"
              >
                <option value="">{f.label}</option>
                {f.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Filter className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          ))}

          {onExport && (
            <button
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 transition-all active:scale-[0.98]"
            >
              <Download size={14} />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {columns.map((col) => (
                <th
                  key={col.key || col.header}
                  onClick={() => col.sortable && handleSort(col.key)}
                  className={`px-5 py-3.5 ${col.className || ''} ${col.sortable ? 'cursor-pointer select-none hover:text-slate-900' : ''}`}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && (
                      <ArrowUpDown size={13} className={sortColumn === col.key ? 'text-purple-600' : 'text-slate-300'} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              Array.from({ length: limit > 5 ? 5 : limit }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="px-5 py-4">
                      <div className="h-4 bg-slate-200/70 rounded-md w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center">
                  <div className="max-w-xs mx-auto space-y-2">
                    <p className="text-sm font-semibold text-slate-800">{emptyMessage}</p>
                    <p className="text-xs text-slate-500">{emptySubtext}</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredData.map((row, index) => (
                <tr key={row.id || index} className="hover:bg-purple-50/40 transition-colors">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className={`px-5 py-3.5 ${col.cellClassName || ''}`}>
                      {col.render ? col.render(row, index) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="block md:hidden p-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/2" />
              <div className="h-3 bg-slate-200 rounded w-3/4" />
            </div>
          ))
        ) : filteredData.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl">
            <p className="text-sm font-semibold text-slate-800">{emptyMessage}</p>
            <p className="text-xs text-slate-500 mt-1">{emptySubtext}</p>
          </div>
        ) : (
          filteredData.map((row, index) =>
            renderMobileCard ? (
              renderMobileCard(row, index)
            ) : (
              <div key={row.id || index} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
                {columns.map((col, cIdx) => (
                  <div key={cIdx} className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-500">{col.header}:</span>
                    <span className="font-semibold text-slate-900">
                      {col.render ? col.render(row, index) : row[col.key]}
                    </span>
                  </div>
                ))}
              </div>
            )
          )
        )}
      </div>

      {/* Pagination Bar */}
      <div className="px-4 md:px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold text-slate-500">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            value={limit}
            onChange={(e) => onLimitChange && onLimitChange(Number(e.target.value))}
            className="px-2 py-1 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-purple-600 text-slate-700"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span>
            Total: {totalItems ?? filteredData.length} records
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1 ml-2">
            <button
              disabled={page <= 1}
              onClick={() => onPageChange && onPageChange(page - 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => onPageChange && onPageChange(page + 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
