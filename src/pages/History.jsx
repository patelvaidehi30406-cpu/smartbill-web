import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Search, 
  Eye, 
  Trash2, 
  Calendar, 
  Download, 
  Printer, 
  Share2, 
  X, 
  Clock, 
  IndianRupee, 
  CheckCircle, 
  XCircle,
  Filter
} from 'lucide-react';

export default function History() {
  const { 
    invoices, 
    deleteInvoiceToTrash, 
    businessProfile, 
    generateDefaultLogo, 
    currentUser,
    addAuditLog 
  } = useContext(AppContext);

  // Search & Filter States
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [productFilter, setProductFilter] = useState('');

  // View Bill Modal States
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceMode, setInvoiceMode] = useState('A4');

  // Filter Logic
  const filteredInvoices = invoices.filter(inv => {
    // 1. Text Search (Invoice Number or Customer Name)
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || 
                          inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
                          inv.customerMobile.includes(search);
    
    // 2. Date Filter (YYYY-MM-DD)
    const matchesDate = !dateFilter || inv.date.startsWith(dateFilter);

    // 3. Customer Specific Text Filter
    const matchesCustomer = !customerFilter || inv.customerName.toLowerCase().includes(customerFilter.toLowerCase());

    // 4. Amount Range
    const val = inv.totalAmount;
    const matchesMinAmount = !amountMin || val >= parseFloat(amountMin);
    const matchesMaxAmount = !amountMax || val <= parseFloat(amountMax);

    // 5. Product Name matching inside the products array
    const matchesProduct = !productFilter || inv.products.some(p => p.name.toLowerCase().includes(productFilter.toLowerCase()));

    return matchesSearch && matchesDate && matchesCustomer && matchesMinAmount && matchesMaxAmount && matchesProduct;
  });

  const handleOpenPreview = (inv) => {
    setSelectedInvoice(inv);
    setIsModalOpen(true);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Invoices & Billing History</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Maintain audit-ready registers of all generated bills</p>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="glass-panel p-6 mb-6">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-sky-500" /> Search & Advanced Filter Ledger
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 text-xs">
          {/* General Search */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">General Search</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
              <input 
                type="text" 
                placeholder="Search Invoice, Mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          {/* Date Picker */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">Billing Date</label>
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
            />
          </div>

          {/* Filter by Customer */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">Customer Name</label>
            <input 
              type="text" 
              placeholder="e.g. Amit Sharma"
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>

          {/* Filter by Product Name */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">Product Name</label>
            <input 
              type="text" 
              placeholder="e.g. Earbuds"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>

          {/* Min Amount */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">Min Amount (₹)</label>
            <input 
              type="number" 
              placeholder="0.00"
              value={amountMin}
              onChange={(e) => setAmountMin(e.target.value)}
              className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-right"
            />
          </div>

          {/* Max Amount */}
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-slate-500">Max Amount (₹)</label>
            <input 
              type="number" 
              placeholder="100000"
              value={amountMax}
              onChange={(e) => setAmountMax(e.target.value)}
              className="w-full p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-right"
            />
          </div>
        </div>
      </div>

      {/* BILLING HISTORY DATAGRID */}
      <div className="glass-panel p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
            <thead>
              <tr className="text-slate-400 text-xs border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3">Invoice No</th>
                <th className="pb-3">Date & Time</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Cashier</th>
                <th className="pb-3">Payment Mode</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Grand Total</th>
                <th className="pb-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                  <td className="py-3.5 font-bold text-slate-800 dark:text-slate-200">{inv.invoiceNumber}</td>
                  <td className="py-3.5 flex items-center text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {new Date(inv.date).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-300 block">{inv.customerName}</span>
                    <span className="text-[10px] text-slate-400">{inv.customerMobile || 'No Phone'}</span>
                  </td>
                  <td className="py-3.5 text-xs text-slate-500">{inv.createdBy}</td>
                  <td className="py-3.5"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{inv.paymentMode}</span></td>
                  <td className="py-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center w-max gap-1 ${
                      inv.paymentStatus === 'Paid' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                    }`}>
                      {inv.paymentStatus === 'Paid' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-extrabold text-slate-800 dark:text-white">₹{inv.totalAmount.toFixed(2)}</td>
                  <td className="py-3.5 text-center">
                    <div className="flex justify-center gap-1">
                      <button 
                        onClick={() => handleOpenPreview(inv)}
                        className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950"
                        title="View Invoice"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this invoice? (This will move the bill to the Trash bin for 90 days).')) {
                            deleteInvoiceToTrash(inv.id);
                          }
                        }}
                        className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950"
                        title="Soft Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">No invoices matched the filter configurations.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- INVOICE VIEW PREVIEW MODAL --- */}
      {isModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-4xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl relative shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                    <FileText className="w-6 h-6 text-sky-500" /> Invoice Lookup Viewer
                  </h3>
                  <p className="text-slate-400 text-xs">Invoice Number: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedInvoice.invoiceNumber}</span></p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                    <button 
                      onClick={() => setInvoiceMode('A4')} 
                      className={`py-1 px-3 text-xs font-bold transition ${invoiceMode === 'A4' ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}
                    >
                      A4 Invoice
                    </button>
                    <button 
                      onClick={() => setInvoiceMode('Thermal')} 
                      className={`py-1 px-3 text-xs font-bold transition ${invoiceMode === 'Thermal' ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}
                    >
                      Thermal Receipt
                    </button>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* DYNAMIC LAYOUT PRINT VIEW */}
              <div className="flex justify-center p-4 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-800 overflow-x-auto">
                {invoiceMode === 'A4' ? (
                  <div className="w-[794px] min-h-[1000px] p-10 bg-white text-slate-800 shadow-lg font-sans border border-slate-200" id="history-a4-print">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <img 
                          src={businessProfile.logo || generateDefaultLogo(businessProfile.name)} 
                          alt="Logo" 
                          className="w-16 h-16 rounded-xl object-cover border"
                        />
                        <div>
                          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{businessProfile.name}</h2>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">{businessProfile.address}</p>
                          <p className="text-xs text-slate-500">GSTIN: <span className="font-bold text-slate-700">{businessProfile.gstNumber}</span></p>
                          <p className="text-xs text-slate-500">Phone: {businessProfile.mobile} | Email: {businessProfile.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <h1 className="text-3xl font-extrabold text-sky-500 uppercase tracking-wider mb-2">Tax Invoice</h1>
                        <p className="text-xs text-slate-500">Invoice No: <span className="font-bold text-slate-800">{selectedInvoice.invoiceNumber}</span></p>
                        <p className="text-xs text-slate-500">Date & Time: {new Date(selectedInvoice.date).toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <hr className="border-slate-100 my-4" />

                    <div className="grid grid-cols-2 gap-8 mb-6 text-xs">
                      <div>
                        <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-1">Billed To:</h4>
                        <p className="font-extrabold text-slate-800 text-sm">{selectedInvoice.customerName}</p>
                        <p className="text-slate-500 mt-1">Mobile: {selectedInvoice.customerMobile || 'N/A'}</p>
                        {selectedInvoice.customerGst && (
                          <p className="text-slate-500">GSTIN: <span className="font-semibold text-slate-700">{selectedInvoice.customerGst}</span></p>
                        )}
                      </div>
                      <div className="text-right">
                        <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-1">Transaction Details:</h4>
                        <p className="text-slate-500">Payment Mode: <span className="font-semibold text-slate-800">{selectedInvoice.paymentMode}</span></p>
                        <p className="text-slate-500">Payment Status: <span className="font-semibold text-emerald-600">{selectedInvoice.paymentStatus}</span></p>
                      </div>
                    </div>

                    <table className="w-full text-left text-xs mb-6 border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                          <th className="py-2.5 px-3">Item Description</th>
                          <th className="py-2.5 px-2">HSN</th>
                          <th className="py-2.5 px-2 text-right">Price</th>
                          <th className="py-2.5 px-2 text-center">Qty</th>
                          <th className="py-2.5 px-2 text-right">Disc.</th>
                          <th className="py-2.5 px-2 text-right">GST %</th>
                          <th className="py-2.5 px-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.products.map((item, idx) => {
                          const itemSub = (item.price * item.quantity) - (item.discount * item.quantity);
                          const tax = itemSub * (item.gst / 100);
                          const total = itemSub + tax;
                          return (
                            <tr key={idx} className="border-b border-slate-100">
                              <td className="py-3 px-3 font-semibold text-slate-800">{item.name}</td>
                              <td className="py-3 px-2 text-slate-500">85183000</td>
                              <td className="py-3 px-2 text-right">₹{item.price.toFixed(2)}</td>
                              <td className="py-3 px-2 text-center">{item.quantity}</td>
                              <td className="py-3 px-2 text-right">₹{(item.discount * item.quantity).toFixed(2)}</td>
                              <td className="py-3 px-2 text-right">{item.gst}%</td>
                              <td className="py-3 px-3 text-right font-bold text-slate-800">₹{total.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    <div className="flex justify-between items-start mb-10 text-xs">
                      <div className="max-w-xs">
                        <h4 className="font-bold text-slate-500 uppercase tracking-wider mb-2">Terms & Conditions</h4>
                        <ol className="list-decimal pl-4 text-slate-400 space-y-1 text-[10px]">
                          <li>Goods once sold will not be taken back.</li>
                          <li>All disputes are subject to local jurisdiction only.</li>
                        </ol>
                        
                        <div className="mt-4 flex items-center gap-3">
                          <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=70x70&data=upi://pay?pa=smartbill@upi&pn=${encodeURIComponent(businessProfile.name)}&am=${selectedInvoice.totalAmount.toFixed(2)}`} 
                            alt="Payment QR" 
                            className="w-16 h-16 border p-1 rounded-lg"
                          />
                          <div>
                            <span className="font-bold text-[10px] text-slate-600 block">Scan to Pay</span>
                            <span className="text-[9px] text-slate-400 block">Use GooglePay, PhonePe, Paytm</span>
                          </div>
                        </div>
                      </div>

                      <div className="w-72 bg-slate-50 p-4 rounded-xl text-slate-700 space-y-2 border">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span className="font-semibold">₹{(selectedInvoice.totalAmount - selectedInvoice.cgst - selectedInvoice.sgst - selectedInvoice.igst).toFixed(2)}</span>
                        </div>
                        {selectedInvoice.cgst > 0 && (
                          <>
                            <div className="flex justify-between text-slate-500 text-[11px]">
                              <span>CGST:</span>
                              <span>₹{selectedInvoice.cgst.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-slate-500 text-[11px]">
                              <span>SGST:</span>
                              <span>₹{selectedInvoice.sgst.toFixed(2)}</span>
                            </div>
                          </>
                        )}
                        {selectedInvoice.igst > 0 && (
                          <div className="flex justify-between text-slate-500 text-[11px]">
                            <span>IGST:</span>
                            <span>₹{selectedInvoice.igst.toFixed(2)}</span>
                          </div>
                        )}
                        <hr className="border-slate-200" />
                        <div className="flex justify-between text-slate-900 font-extrabold text-base pt-1">
                          <span>Grand Total:</span>
                          <span className="text-sky-600">₹{selectedInvoice.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-end mt-16 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium">Billed by Cashier: {selectedInvoice.createdBy}</p>
                      </div>
                      <div className="text-center border-t border-slate-300 pt-3 w-48">
                        <p className="font-bold text-slate-800">{businessProfile.owner}</p>
                        <p className="text-[10px] text-slate-400">Authorized Signatory</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-[300px] p-4 bg-white text-black shadow-lg font-mono text-xs border border-dashed border-slate-400" id="history-thermal-print">
                    <div className="text-center mb-4">
                      <h3 className="font-bold text-md leading-none uppercase">{businessProfile.name}</h3>
                      <p className="text-[9px] mt-1">{businessProfile.address.substring(0, 45)}...</p>
                      <p className="text-[9px]">TEL: {businessProfile.mobile}</p>
                      <p className="text-[9px]">GSTIN: {businessProfile.gstNumber}</p>
                      <p className="text-[9px]">--------------------------------</p>
                      <h4 className="font-bold mt-1">CASH RECEIPT</h4>
                      <p className="text-[9px]">--------------------------------</p>
                    </div>

                    <div className="space-y-1 text-[9px] mb-3">
                      <div>INVOICE: {selectedInvoice.invoiceNumber}</div>
                      <div>DATE: {new Date(selectedInvoice.date).toLocaleString()}</div>
                      <div>CUST: {selectedInvoice.customerName}</div>
                      {selectedInvoice.customerMobile && <div>CUST TEL: {selectedInvoice.customerMobile}</div>}
                    </div>

                    <table className="w-full text-[9px] mb-3 text-left">
                      <thead>
                        <tr className="border-b border-black font-bold">
                          <th className="pb-1">ITEM</th>
                          <th className="pb-1 text-center">QTY</th>
                          <th className="pb-1 text-right">TOTAL</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.products.map((item, idx) => {
                          const sub = (item.price * item.quantity) - (item.discount * item.quantity);
                          return (
                            <tr key={idx}>
                              <td className="py-1 truncate max-w-[140px]">{item.name}</td>
                              <td className="py-1 text-center">{item.quantity}</td>
                              <td className="py-1 text-right">₹{sub.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    <div className="text-[9px] space-y-1 border-t border-dashed border-black pt-2">
                      <div className="flex justify-between">
                        <span>TAXABLE VAL:</span>
                        <span>₹{(selectedInvoice.totalAmount - selectedInvoice.cgst - selectedInvoice.sgst - selectedInvoice.igst).toFixed(2)}</span>
                      </div>
                      {selectedInvoice.cgst > 0 && (
                        <div className="flex justify-between">
                          <span>CGST + SGST:</span>
                          <span>₹{(selectedInvoice.cgst + selectedInvoice.sgst).toFixed(2)}</span>
                        </div>
                      )}
                      {selectedInvoice.igst > 0 && (
                        <div className="flex justify-between">
                          <span>IGST:</span>
                          <span>₹{selectedInvoice.igst.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-xs border-t border-black pt-1">
                        <span>NET TOTAL:</span>
                        <span>₹{selectedInvoice.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="text-center mt-6">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=upi://pay?pa=smartbill@upi&pn=${encodeURIComponent(businessProfile.name)}&am=${selectedInvoice.totalAmount.toFixed(2)}`} 
                        alt="UPI QR" 
                        className="w-16 h-16 mx-auto border p-1 rounded"
                      />
                      <p className="text-[8px] mt-2 font-bold">SCAN TO PAY VIA UPI</p>
                      <p className="text-[8px] mt-2">THANK YOU! VISIT AGAIN.</p>
                      <p className="text-[7px] text-slate-400">Cashier: {selectedInvoice.createdBy}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="flex flex-wrap gap-4 mt-8 border-t border-slate-100 dark:border-slate-800 pt-6">
              <button 
                onClick={() => {
                  window.print();
                  addAuditLog(`Reprinted Invoice ${selectedInvoice.invoiceNumber} (${invoiceMode} format)`);
                }}
                className="btn-primary flex-1 justify-center"
              >
                <Printer className="w-5 h-5" /> Reprint Invoice
              </button>
              <button 
                onClick={() => {
                  alert('PDF download triggered (In production, this downloads the dynamically rendered PDF document).');
                  addAuditLog(`Downloaded PDF copy of ${selectedInvoice.invoiceNumber}`);
                }}
                className="btn-secondary flex-1 justify-center"
              >
                <Download className="w-5 h-5" /> Redownload PDF
              </button>
              <button 
                onClick={() => {
                  alert('Shared again via client messenger channels.');
                  addAuditLog(`Reshared Invoice ${selectedInvoice.invoiceNumber}`);
                }}
                className="btn-secondary flex-1 justify-center text-emerald-600"
              >
                <Share2 className="w-5 h-5" /> Reshare Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
