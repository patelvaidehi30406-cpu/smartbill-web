import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Trash2, 
  RotateCcw, 
  ShieldAlert, 
  Activity, 
  Search, 
  Clock, 
  FileSpreadsheet, 
  Check,
  Calendar,
  UserCheck
} from 'lucide-react';

export default function TrashAudit() {
  const { 
    trashInvoices, 
    restoreInvoiceFromTrash, 
    auditLogs, 
    currentUser 
  } = useContext(AppContext);

  const [logSearch, setLogSearch] = useState('');
  const [logUserFilter, setLogUserFilter] = useState('');

  // Access Security: Admin/Owner or Manager can look at logs & trash. Cashier cannot restore.
  const isOwner = currentUser.role === 'Owner';
  const isManager = currentUser.role === 'Manager';
  const hasAccess = isOwner || isManager;

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(logSearch.toLowerCase());
    const matchesUser = !logUserFilter || log.user === logUserFilter;
    return matchesSearch && matchesUser;
  });

  // Get unique list of operators from logs for filter dropdown
  const uniqueUsers = Array.from(new Set(auditLogs.map(l => l.user)));

  if (!hasAccess) {
    return (
      <div className="fade-in glass-panel p-8 text-center max-w-lg mx-auto mt-16 flex flex-col items-center gap-4">
        <ShieldAlert className="w-16 h-16 text-rose-500" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Access Level Restriction</h3>
        <p className="text-slate-400 text-sm">
          Audit Logs and Trashed Receipts contain sensitive financial transactions and operational modifications. 
          Your current profile role (<span className="font-semibold text-rose-500">{currentUser.role}</span>) does not possess permission to open this console.
        </p>
        <span className="text-xs text-slate-400">Please authenticate as an Owner or Manager to gain entry.</span>
      </div>
    );
  }

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* LEFT COLUMN: SECURE TRASH BIN (8 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-6" style={{ gridColumn: 'span 2' }}>
        <div className="glass-panel p-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-500" /> Recycler Trash Bin
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Soft-deleted bills are safely stored here for 90 days before final auto-purge.</p>
            </div>
            <span className="bg-rose-100 dark:bg-rose-950 text-rose-600 px-3 py-1 rounded-full text-xs font-bold">
              {trashInvoices.length} Bills
            </span>
          </div>

          {/* Retention Notification */}
          <div className="bg-amber-50/50 dark:bg-amber-950/20 border-l-4 border-amber-500 p-3 rounded-lg text-xs text-amber-600 dark:text-amber-400 mb-6">
            <span className="font-semibold">Security Protocol:</span> Invoices cannot be permanently deleted by cashiers. Only business administrators can restore files. Trashed bills remain searchable for tax compliance.
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {trashInvoices.map((inv) => {
              // Calculate remaining days (90 days total)
              const deletedDate = new Date(inv.deletedAt);
              const today = new Date();
              const diffTime = Math.abs(today - deletedDate);
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              const daysRemaining = Math.max(0, 90 - diffDays);

              return (
                <div key={inv.id} className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{inv.invoiceNumber}</span>
                      <span className="text-[10px] bg-rose-50 dark:bg-rose-950/40 text-rose-600 border px-1.5 py-0.5 rounded uppercase font-semibold">
                        Deleted by {inv.deletedBy}
                      </span>
                    </div>
                    <span className="text-slate-400 text-xs block mt-1">Client: {inv.customerName} | Value: ₹{inv.totalAmount.toFixed(2)}</span>
                    <span className="text-slate-400 text-[10px] block mt-1">
                      Deleted: {new Date(inv.deletedAt).toLocaleDateString()} ({daysRemaining} days left before purge)
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {isOwner ? (
                      <button 
                        onClick={() => restoreInvoiceFromTrash(inv.id)}
                        className="btn-secondary py-1.5 px-3 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1"
                        title="Restore Bill"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Restore
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">Owner role req.</span>
                    )}
                  </div>
                </div>
              );
            })}
            {trashInvoices.length === 0 && (
              <div className="py-12 text-center text-slate-400 text-sm">Trash bin is currently empty.</div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: ACTION AUDIT TRAILS (5 cols) */}
      <div className="flex flex-col gap-6">
        <div className="glass-panel p-6 flex-1 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-sky-500" /> Operational Audit Trail
          </h3>

          {/* Audit Logs Filter Controls */}
          <div className="flex flex-col gap-3 text-xs mb-6">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
              <input 
                type="text" 
                placeholder="Search audit actions..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
            
            <div className="flex gap-2">
              <select 
                value={logUserFilter} 
                onChange={(e) => setLogUserFilter(e.target.value)}
                className="flex-1 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option value="">All Users</option>
                {uniqueUsers.map(user => (
                  <option key={user} value={user}>{user}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Audit Logs Lists */}
          <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1 flex-1">
            {filteredLogs.map((log) => (
              <div key={log.id} className="border-b border-slate-100 dark:border-slate-800/80 pb-3 last:border-b-0 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-sky-500" /> {log.user}
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 rounded uppercase">
                    {log.role}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-1 font-medium">{log.action}</p>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(log.timestamp).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <div className="py-12 text-center text-slate-400">No audit logs found matching criteria.</div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
