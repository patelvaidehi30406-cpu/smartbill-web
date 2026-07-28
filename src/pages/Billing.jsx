import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Plus, 
  Trash2, 
  User, 
  Barcode, 
  IndianRupee, 
  Download, 
  Printer, 
  Share2, 
  Save, 
  FileText,
  Building2,
  Calendar,
  Layers,
  History as HistoryIcon,
  PlusCircle
} from 'lucide-react';

export default function Billing() {
  const { 
    products, 
    customers, 
    addInvoice, 
    businessProfile, 
    generateDefaultLogo,
    addCustomer,
    addAuditLog
  } = useContext(AppContext);

  // --- Subheader Actions Trigger ---
  const handleNewInvoice = () => {
    setInvoiceNumber(`INV-${String(Math.floor(100 + Math.random() * 900))}`);
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setDueDate('');
    
    // Reset business pre-fills
    setBusName(businessProfile.name);
    setBusEmail(businessProfile.email);
    setBusPhone(businessProfile.mobile);
    setBusAddress(businessProfile.address);
    setBusGst(businessProfile.gstNumber);

    // Reset client pre-fills
    setSelectedCustomerId('');
    setClientName('Client Name');
    setClientPhone('');
    setClientEmail('');
    setClientAddress('');
    setClientGst('');

    // Reset cart and options
    setCart([]);
    setDiscountValue(0);
    setPaymentMode('UPI');
    setPaymentStatus('Paid');
    
    setShowToast(false);
  };

  // --- Billing State ---
  const [invoiceNumber, setInvoiceNumber] = useState('INV-001');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');

  // Business Details State (Sender)
  const [busName, setBusName] = useState(businessProfile.name);
  const [busEmail, setBusEmail] = useState(businessProfile.email);
  const [busPhone, setBusPhone] = useState(businessProfile.mobile);
  const [busAddress, setBusAddress] = useState(businessProfile.address);
  const [busGst, setBusGst] = useState(businessProfile.gstNumber);

  // Client Details State (Receiver)
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [clientName, setClientName] = useState('Client Name');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientGst, setClientGst] = useState('');

  // Cart & Pricing
  const [cart, setCart] = useState([
    { id: 'p_temp_1', name: 'Web Design Service', price: 1500, quantity: 1, discount: 0, gst: 18, hsn: '998311' }
  ]);
  const [discountType, setDiscountType] = useState('flat'); // flat or percent
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [taxState, setTaxState] = useState('Intra-State'); // Intra-State (CGST+SGST) vs Inter-State (IGST)
  const [barcodeSearch, setBarcodeSearch] = useState('');

  // Notification Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Auto load customer values when a registered customer is selected
  useEffect(() => {
    if (selectedCustomerId && selectedCustomerId !== 'new') {
      const cust = customers.find(c => c.id === selectedCustomerId);
      if (cust) {
        setClientName(cust.name);
        setClientPhone(cust.mobile);
        setClientAddress(cust.address);
        setClientGst(cust.gstNumber);
      }
    }
  }, [selectedCustomerId, customers]);

  // Scan Barcode
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    if (!barcodeSearch) return;

    const prod = products.find(p => p.barcode === barcodeSearch || p.id === barcodeSearch);
    if (prod) {
      addToCart(prod);
      setBarcodeSearch('');
    } else {
      alert(`Product with identifier "${barcodeSearch}" not found.`);
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const exist = prev.find(item => item.id === product.id);
      if (exist) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1, discount: 0, gst: product.gst, hsn: product.hsn }];
      }
    });
  };

  const addBlankItem = () => {
    const newItem = {
      id: 'custom_' + Date.now(),
      name: 'Custom Product/Service',
      price: 0,
      quantity: 1,
      discount: 0,
      gst: 18,
      hsn: ''
    };
    setCart(prev => [...prev, newItem]);
  };

  const updateCartField = (id, field, val) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        let parsed = val;
        if (field === 'price' || field === 'discount' || field === 'gst') {
          parsed = parseFloat(val) || 0;
        } else if (field === 'quantity') {
          parsed = parseInt(val) || 0;
        }
        return { ...item, [field]: parsed };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // --- Calculations ---
  const cartSubtotal = cart.reduce((sum, item) => {
    return sum + (item.price * item.quantity - item.discount * item.quantity);
  }, 0);

  const getInvoiceDiscount = () => {
    if (discountType === 'flat') {
      return parseFloat(discountValue) || 0;
    } else {
      return (cartSubtotal * (parseFloat(discountValue) || 0)) / 100;
    }
  };

  const invoiceDiscount = getInvoiceDiscount();
  const taxableAmount = Math.max(0, cartSubtotal - invoiceDiscount);

  // Detailed CGST/SGST/IGST tax splitting
  const getTaxSplits = () => {
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    cart.forEach(item => {
      const itemSub = (item.price * item.quantity) - (item.discount * item.quantity);
      // distribute overall invoice discount proportionally
      const ratio = cartSubtotal > 0 ? itemSub / cartSubtotal : 0;
      const itemTaxable = Math.max(0, itemSub - (invoiceDiscount * ratio));
      const taxTotal = itemTaxable * (item.gst / 100);

      if (taxState === 'Intra-State') {
        cgst += taxTotal / 2;
        sgst += taxTotal / 2;
      } else {
        igst += taxTotal;
      }
    });

    return { cgst, sgst, igst, totalTax: cgst + sgst + igst };
  };

  const taxes = getTaxSplits();
  const grandTotal = taxableAmount + taxes.totalTax;

  // Save Bill Action
  const handleSaveInvoice = () => {
    if (cart.length === 0) return alert('Your cart is empty! Cannot generate invoice.');

    const newInvoice = {
      customerId: selectedCustomerId && selectedCustomerId !== 'new' ? selectedCustomerId : null,
      customerName: clientName,
      customerMobile: clientPhone,
      customerGst: clientGst,
      products: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        discount: item.discount,
        gst: item.gst
      })),
      cgst: taxes.cgst,
      sgst: taxes.sgst,
      igst: taxes.igst,
      totalAmount: grandTotal,
      paymentMode,
      paymentStatus
    };

    addInvoice(newInvoice);
    addAuditLog(`Generated Invoice ${invoiceNumber} for client: ${clientName} (Total: ₹${grandTotal.toFixed(2)})`);

    setToastMessage(`Invoice ${invoiceNumber} Saved to History successfully!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const handlePrintTrigger = () => {
    // Triggers local browser window print
    window.print();
    addAuditLog(`Sent Invoice ${invoiceNumber} to Printer`);
  };

  return (
    <div className="flex flex-col gap-5">
      
      {/* 1. POS SUB-HEADER ACTIONS */}
      <div className="flex items-center justify-between no-print">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">GST Invoice Builder</p>
          <h2 className="page-title">Create Invoice</h2>
        </div>
        
        <div className="flex gap-2.5">
          <button onClick={handleNewInvoice} className="btn-secondary">
            New Draft
          </button>
          <button onClick={handleSaveInvoice} className="btn-primary">
            <Save size={15} /> Save Bill
          </button>
          <button onClick={handlePrintTrigger} className="btn-primary">
            <Printer size={15} /> Print / PDF
          </button>
        </div>
      </div>

      {/* TOAST */}
      {showToast && (
        <div className="toast-success no-print animate-slide-up">
          <FileText size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. SPLIT LAYOUT */}
      <div className="billing-split-grid">
        
        {/* LEFT: SCROLLABLE FORM */}
        <div className="billing-form-col">
          
          {/* A. INVOICE INFO */}
          <div className="form-card">
            <div className="form-card-title">
              <Calendar size={14} className="text-sky-500" /> Invoice Metadata
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="field-label">Invoice No.</label>
                <input type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="INV-001" className="field-input" />
              </div>
              <div>
                <label className="field-label">Date</label>
                <input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} className="field-input" />
              </div>
              <div>
                <label className="field-label">Due Date</label>
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="field-input" />
              </div>
            </div>
          </div>

          {/* B. BUSINESS DETAILS */}
          <div className="form-card">
            <div className="form-card-title">
              <Building2 size={14} className="text-sky-500" /> Business Details (Sender)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="field-label">Business Name</label>
                <input type="text" value={busName} onChange={e => setBusName(e.target.value)} className="field-input" />
              </div>
              <div>
                <label className="field-label">Phone</label>
                <input type="tel" value={busPhone} onChange={e => setBusPhone(e.target.value)} className="field-input" />
              </div>
              <div>
                <label className="field-label">GSTIN</label>
                <input type="text" value={busGst} onChange={e => setBusGst(e.target.value)} className="field-input" />
              </div>
              <div className="col-span-2">
                <label className="field-label">Address</label>
                <textarea value={busAddress} rows={2} onChange={e => setBusAddress(e.target.value)} className="field-input resize-none" />
              </div>
            </div>
          </div>

          {/* C. CLIENT DETAILS */}
          <div className="form-card">
            <div className="form-card-title">
              <User size={14} className="text-sky-500" /> Customer (Receiver)
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="field-label">Select Registered Customer</label>
                <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="field-input">
                  <option value="">-- Manual / Walk-In Customer --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label">Client Name *</label>
                  <input type="text" value={clientName} onChange={e => setClientName(e.target.value)} className="field-input" />
                </div>
                <div>
                  <label className="field-label">Mobile *</label>
                  <input type="tel" value={clientPhone} onChange={e => setClientPhone(e.target.value)} className="field-input" />
                </div>
                <div className="col-span-2">
                  <label className="field-label">GSTIN (Optional)</label>
                  <input type="text" value={clientGst} onChange={e => setClientGst(e.target.value)} className="field-input" />
                </div>
                <div className="col-span-2">
                  <label className="field-label">Billing Address</label>
                  <textarea value={clientAddress} rows={2} onChange={e => setClientAddress(e.target.value)} className="field-input resize-none" />
                </div>
              </div>
            </div>
          </div>

          {/* D. INVOICE ITEMS */}
          <div className="form-card">
            <div className="form-card-title">
              <Layers size={14} className="text-sky-500" />
              <span className="flex-1">Invoice Items</span>
              <button type="button" onClick={addBlankItem} className="flex items-center gap-1 text-sky-500 font-bold text-xs hover:text-sky-700 bg-transparent border-none cursor-pointer normal-case tracking-normal">
                <PlusCircle size={13} /> Add Item
              </button>
            </div>

            {/* Barcode search */}
            <div className="flex gap-2 mb-3">
              <input type="text" placeholder="Scan barcode or search product ID..." value={barcodeSearch} onChange={e => setBarcodeSearch(e.target.value)} onKeyDown={e => { if(e.key === 'Enter') handleBarcodeSubmit(e); }} className="field-input flex-1" />
              <button type="button" onClick={handleBarcodeSubmit} className="btn-secondary flex-shrink-0">Scan</button>
            </div>

            {/* Items */}
            <div className="flex flex-col gap-3">
              {cart.map((item, idx) => (
                <div key={item.id} className="border border-slate-100 bg-slate-50/60 rounded-xl p-3.5 relative flex flex-col gap-2.5">
                  <button type="button" onClick={() => removeFromCart(item.id)} className="absolute top-3 right-3 text-slate-300 hover:text-rose-400 bg-transparent border-none cursor-pointer transition-colors">
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="field-label">Description</label>
                      <input type="text" value={item.name} onChange={e => updateCartField(item.id, 'name', e.target.value)} className="field-input" />
                    </div>
                    <div>
                      <label className="field-label">HSN</label>
                      <input type="text" value={item.hsn} onChange={e => updateCartField(item.id, 'hsn', e.target.value)} className="field-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="field-label">Rate ₹</label>
                      <input type="number" value={item.price} onChange={e => updateCartField(item.id, 'price', e.target.value)} className="field-input" />
                    </div>
                    <div>
                      <label className="field-label">Qty</label>
                      <input type="number" value={item.quantity} onChange={e => updateCartField(item.id, 'quantity', e.target.value)} className="field-input" />
                    </div>
                    <div>
                      <label className="field-label">Disc ₹</label>
                      <input type="number" value={item.discount} onChange={e => updateCartField(item.id, 'discount', e.target.value)} className="field-input" />
                    </div>
                    <div>
                      <label className="field-label">GST %</label>
                      <select value={item.gst} onChange={e => updateCartField(item.id, 'gst', e.target.value)} className="field-input">
                        {[0,5,12,18,28].map(g => <option key={g} value={g}>{g}%</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <div className="py-8 text-center text-slate-300 text-sm font-medium border-2 border-dashed border-slate-100 rounded-xl">No items yet — click Add Item or scan a barcode</div>
              )}
            </div>
          </div>

          {/* E. SETTINGS */}
          <div className="form-card">
            <div className="form-card-title">Billing Settings</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">Tax Type</label>
                <select value={taxState} onChange={e => setTaxState(e.target.value)} className="field-input">
                  <option value="Intra-State">Intra-State (CGST + SGST)</option>
                  <option value="Inter-State">Inter-State (IGST)</option>
                </select>
              </div>
              <div>
                <label className="field-label">Invoice Discount</label>
                <div className="flex gap-2">
                  <select value={discountType} onChange={e => setDiscountType(e.target.value)} className="field-input w-16 flex-shrink-0">
                    <option value="flat">₹</option>
                    <option value="percent">%</option>
                  </select>
                  <input type="number" value={discountValue} onChange={e => setDiscountValue(e.target.value)} placeholder="0" className="field-input flex-1" />
                </div>
              </div>
              <div>
                <label className="field-label">Payment Mode</label>
                <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)} className="field-input">
                  <option>UPI</option><option>Cash</option><option>Card</option><option>Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="field-label">Payment Status</label>
                <select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)} className="field-input">
                  <option>Paid</option><option>Unpaid (Pending)</option>
                </select>
              </div>
            </div>
          </div>

          {/* F. SAVE */}
          <button onClick={handleSaveInvoice} className="btn-primary py-3.5 text-sm w-full">
            <Save size={16} /> Generate &amp; Save Invoice
          </button>
        </div>

        {/* RIGHT: A4 PREVIEW */}
        <div className="billing-preview-col">
          <div className="a4-sheet" id="print-sheet-invoice">
            {/* Document Header */}
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-extrabold text-[#0EA5E9] tracking-tight uppercase leading-none">Invoice</h1>
                  <span className="text-[10px] text-slate-400 font-bold block mt-1 tracking-wider uppercase">Tax Invoice - India</span>
                  <p className="font-extrabold text-slate-800 text-sm mt-3">{busName || 'Your Company Name'}</p>
                  <p className="text-[10px] text-slate-500 mt-1 max-w-[240px] leading-relaxed">{busAddress || 'Shop address details'}</p>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">GSTIN: {busGst || '27AAAAA1111A1Z1'}</p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Invoice #</div>
                  <div className="font-extrabold text-slate-800 text-sm">{invoiceNumber}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mt-3">Date</div>
                  <div className="font-extrabold text-slate-800 text-sm">{invoiceDate}</div>
                  {dueDate && (
                    <>
                      <div className="text-[10px] font-bold text-slate-400 uppercase mt-3">Due Date</div>
                      <div className="font-extrabold text-slate-800 text-sm">{dueDate}</div>
                    </>
                  )}
                </div>
              </div>

              {/* Sender / Receiver Addresses */}
              <div className="grid grid-cols-2 gap-8 my-6 py-4 border-t border-b border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">From</span>
                  <p className="font-bold text-slate-800">{busName}</p>
                  <p className="text-slate-500 mt-0.5">{busPhone}</p>
                  <p className="text-slate-500">{busEmail}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Bill To</span>
                  <p className="font-bold text-slate-800">{clientName}</p>
                  {clientPhone && <p className="text-slate-500 mt-0.5">Mobile: {clientPhone}</p>}
                  {clientGst && <p className="text-slate-500">GSTIN: <span className="font-semibold">{clientGst}</span></p>}
                  {clientAddress && <p className="text-slate-500 leading-relaxed mt-0.5">{clientAddress}</p>}
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs mb-8 border-collapse">
                <thead>
                  <tr className="text-slate-400 font-bold border-b border-slate-200">
                    <th className="py-2.5">Description</th>
                    <th className="py-2.5 text-center">Qty</th>
                    <th className="py-2.5 text-right">Rate</th>
                    <th className="py-2.5 text-right">Disc.</th>
                    <th className="py-2.5 text-right">GST %</th>
                    <th className="py-2.5 text-right pr-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item, idx) => {
                    const itemSub = (item.price * item.quantity) - (item.discount * item.quantity);
                    const itemTotal = itemSub * (1 + item.gst / 100);
                    return (
                      <tr key={idx} className="border-b border-slate-100 font-medium">
                        <td className="py-3 text-slate-800">
                          <span className="font-bold block">{item.name}</span>
                          {item.hsn && <span className="text-[9px] text-slate-400">HSN: {item.hsn}</span>}
                        </td>
                        <td className="py-3 text-center">{item.quantity}</td>
                        <td className="py-3 text-right">₹{item.price.toFixed(2)}</td>
                        <td className="py-3 text-right">₹{(item.discount * item.quantity).toFixed(2)}</td>
                        <td className="py-3 text-right">{item.gst}%</td>
                        <td className="py-3 text-right pr-2 font-bold text-slate-800">₹{itemTotal.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations Summary block */}
            <div className="flex justify-between items-start pt-4 border-t border-slate-150">
              {/* Terms and Payment QR code */}
              <div className="max-w-[250px] text-[10px] text-slate-400 space-y-2">
                <div>
                  <span className="font-bold text-slate-600 block uppercase mb-1">Terms & Conditions</span>
                  <p className="leading-relaxed">1. Standard CGST/SGST/IGST tax rates apply. 2. Payments via UPI scans are credited immediately. 3. Disputes subject to store local jurisdiction.</p>
                </div>
                
                {/* QR Code */}
                <div className="flex items-center gap-3 pt-2">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=upi://pay?pa=smartbill@upi&pn=${encodeURIComponent(busName)}&am=${grandTotal.toFixed(2)}`} 
                    alt="Payment QR" 
                    className="w-12 h-12 border p-1 rounded"
                  />
                  <div>
                    <span className="font-bold text-[9px] text-slate-500 block">Scan to Pay via UPI</span>
                    <span className="text-[8px] text-slate-400">GooglePay, PhonePe, Paytm</span>
                  </div>
                </div>
              </div>

              {/* Math Totals */}
              <div className="w-56 text-slate-600 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-800">₹{(grandTotal - taxes.totalTax).toFixed(2)}</span>
                </div>
                {taxes.cgst > 0 && (
                  <>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>CGST:</span>
                      <span>₹{taxes.cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>SGST:</span>
                      <span>₹{taxes.sgst.toFixed(2)}</span>
                    </div>
                  </>
                )}
                {taxes.igst > 0 && (
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>IGST:</span>
                    <span>₹{taxes.igst.toFixed(2)}</span>
                  </div>
                )}
                <hr className="border-slate-100" />
                <div className="flex justify-between text-slate-900 font-extrabold text-base pt-1">
                  <span>Grand Total:</span>
                  <span className="text-[#0EA5E9]">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Signature Footer */}
            <div className="flex justify-between items-end mt-12 text-[10px] text-slate-400">
              <div>Invoice generated via SmartBill Pro</div>
              <div className="text-center border-t w-36 pt-2">
                <span className="font-bold text-slate-800 block text-xs">{businessProfile.owner || 'Proprietor'}</span>
                <span>Authorized Signatory</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
