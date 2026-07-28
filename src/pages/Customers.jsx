import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  User, 
  Phone, 
  MapPin, 
  FileText,
  IndianRupee,
  X
} from 'lucide-react';

export default function Customers() {
  const { customers, invoices, addCustomer, updateCustomer, deleteCustomer, currentUser } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Form States
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [balance, setBalance] = useState('');

  // Permission Check
  const canModify = currentUser.role === 'Owner' || currentUser.role === 'Manager';

  const resetForm = () => {
    setName('');
    setMobile('');
    setAddress('');
    setGstNumber('');
    setBalance('');
    setSelectedCustomer(null);
    setEditMode(false);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c) => {
    setSelectedCustomer(c);
    setName(c.name);
    setMobile(c.mobile);
    setAddress(c.address);
    setGstNumber(c.gstNumber || '');
    setBalance(c.balance);
    setEditMode(true);
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name || !mobile) return alert('Name and Mobile Number are required!');

    const payload = {
      name,
      mobile,
      address,
      gstNumber,
      balance: parseFloat(balance) || 0
    };

    if (editMode && selectedCustomer) {
      updateCustomer({ ...payload, id: selectedCustomer.id });
    } else {
      addCustomer(payload);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const handleOpenHistoryModal = (c) => {
    setSelectedCustomer(c);
    setIsHistoryModalOpen(true);
  };

  // Find all invoices for the selected customer
  const customerInvoices = selectedCustomer 
    ? invoices.filter(inv => inv.customerId === selectedCustomer.id || inv.customerMobile === selectedCustomer.mobile)
    : [];

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.mobile.includes(search) ||
    (c.gstNumber && c.gstNumber.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Customer Database</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Manage client info, purchase history, and outstanding ledgers</p>
        </div>
        {canModify && (
          <button onClick={handleOpenAddModal} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Customer
          </button>
        )}
      </div>

      {/* Controls & Search */}
      <div className="glass-panel p-4 mb-6 flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
          <input 
            type="text" 
            placeholder="Search by Name, Mobile number, or GSTIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700 dark:text-slate-200"
          />
        </div>
      </div>

      {/* Customers List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {filteredCustomers.map(c => (
          <div key={c.id} className="glass-panel p-5 flex flex-col justify-between relative">
            <div>
              <div className="flex items-start gap-4">
                <div className="bg-sky-100 dark:bg-sky-950/40 p-3 rounded-full text-sky-600 dark:text-sky-400">
                  <User className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 dark:text-white truncate">{c.name}</h4>
                  <div className="flex items-center gap-1.5 mt-1 text-slate-500 dark:text-slate-400 text-xs">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{c.mobile}</span>
                  </div>
                  {c.gstNumber && (
                    <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 rounded border border-slate-200 dark:border-slate-700 uppercase">
                      GSTIN: {c.gstNumber}
                    </span>
                  )}
                </div>
              </div>

              {c.address && (
                <div className="flex gap-1.5 mt-4 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="line-clamp-2">{c.address}</span>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-semibold tracking-wider block">Outstanding Ledger</span>
                <span className={`font-extrabold text-base flex items-center ${c.balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>
                  <IndianRupee className="w-4 h-4" /> {c.balance.toFixed(2)}
                </span>
              </div>
              <button 
                onClick={() => handleOpenHistoryModal(c)}
                className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" /> History
              </button>
            </div>

            {/* Actions Panel */}
            {canModify && (
              <div className="mt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <button 
                  onClick={() => handleOpenEditModal(c)} 
                  className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center"
                >
                  Edit Profile
                </button>
                <button 
                  onClick={() => { if(confirm('Are you sure you want to delete this customer?')) deleteCustomer(c.id); }} 
                  className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950 hover:text-rose-500 hover:border-rose-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400">No customers registered. Please add customers using the button above.</div>
        )}
      </div>

      {/* --- ADD / EDIT CUSTOMER MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl relative shadow-2xl">
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              {editMode ? 'Edit Customer Profile' : 'Register New Customer'}
            </h3>

            <form onSubmit={handleSave} className="flex flex-col gap-4 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Customer Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  placeholder="e.g. Amit Sharma"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Mobile Number *</label>
                <input 
                  type="tel" 
                  pattern="[0-9]{10}"
                  maxLength="10"
                  value={mobile} 
                  onChange={(e) => setMobile(e.target.value)} 
                  required
                  placeholder="e.g. 9988776655"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">GST Number (Optional)</label>
                <input 
                  type="text" 
                  value={gstNumber} 
                  onChange={(e) => setGstNumber(e.target.value)} 
                  placeholder="e.g. 27BBBBB2222B2Z2"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Opening Balance (₹)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={balance} 
                  onChange={(e) => setBalance(e.target.value)} 
                  placeholder="e.g. 0.00"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Billing Address</label>
                <textarea 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  placeholder="e.g. Apartment, Street, City, State, Pincode"
                  rows="3"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                />
              </div>

              <button type="submit" className="btn-primary w-full justify-center mt-4 py-3">
                {editMode ? 'Update Client Details' : 'Register Customer'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- PURCHASE HISTORY MODAL --- */}
      {isHistoryModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl relative shadow-2xl max-h-[85vh] overflow-y-auto">
            <button 
              onClick={() => setIsHistoryModalOpen(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Purchase History</h3>
            <p className="text-slate-400 text-xs mb-6">Client: <span className="font-semibold text-sky-500">{selectedCustomer.name}</span> ({selectedCustomer.mobile})</p>

            <div className="flex flex-col gap-4">
              {customerInvoices.map(inv => (
                <div key={inv.id} className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/50 dark:bg-slate-800/30">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{inv.invoiceNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        inv.paymentStatus === 'Paid' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                      }`}>{inv.paymentStatus}</span>
                    </div>
                    <span className="text-slate-400 text-xs block mt-1">
                      Date: {new Date(inv.date).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs block mt-1 truncate max-w-sm">
                      Items: {inv.products.map(p => `${p.name} (x${p.quantity})`).join(', ')}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-extrabold text-slate-800 dark:text-white">₹{inv.totalAmount.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-400 mt-1">Paid via {inv.paymentMode}</span>
                  </div>
                </div>
              ))}
              {customerInvoices.length === 0 && (
                <div className="py-12 text-center text-slate-400 text-sm">No transaction history found for this customer.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
