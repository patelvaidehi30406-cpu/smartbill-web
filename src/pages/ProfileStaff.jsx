import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Building2, 
  Users, 
  ShieldCheck, 
  Upload, 
  Save, 
  UserPlus, 
  Power,
  Info,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export default function ProfileStaff() {
  const { 
    businessProfile, 
    setBusinessProfile, 
    generateDefaultLogo,
    currentUser, 
    setCurrentUser,
    addAuditLog 
  } = useContext(AppContext);

  // Business Profile Form State
  const [bName, setBName] = useState(businessProfile.name);
  const [bOwner, setBOwner] = useState(businessProfile.owner);
  const [bGst, setBGst] = useState(businessProfile.gstNumber);
  const [bAddress, setBAddress] = useState(businessProfile.address);
  const [bMobile, setBMobile] = useState(businessProfile.mobile);
  const [bEmail, setBEmail] = useState(businessProfile.email);
  const [bCategory, setBCategory] = useState(businessProfile.category);
  const [bLogo, setBLogo] = useState(businessProfile.logo);

  const [isSavedNotify, setIsSavedNotify] = useState(false);

  // Staff simulation list
  const staffMembers = [
    { name: 'Rajiv Mehta', role: 'Owner', email: 'rajiv@smartbill.in', status: 'Active' },
    { name: 'Amit Patel', role: 'Manager', email: 'amit@smartbill.in', status: 'Active' },
    { name: 'Sanjay Shah', role: 'Cashier', email: 'sanjay@smartbill.in', status: 'Active' }
  ];

  // Save Business Profile
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = {
      name: bName,
      owner: bOwner,
      gstNumber: bGst,
      address: bAddress,
      mobile: bMobile,
      email: bEmail,
      category: bCategory,
      logo: bLogo
    };
    setBusinessProfile(updated);
    addAuditLog(`Updated Business Configuration Profile`);
    setIsSavedNotify(true);
    setTimeout(() => setIsSavedNotify(false), 3000);
  };

  // Switch Simulated Logged In Operator
  const handleSwitchOperator = (staff) => {
    setCurrentUser({
      name: staff.name,
      role: staff.role,
      mobile: '9876543210',
      email: staff.email
    });
    addAuditLog(`Switched Session Role to ${staff.role} (${staff.name})`);
  };

  const categories = [
    'Clothing & Garments', 
    'Grocery & Provision', 
    'Electronics & Mobiles', 
    'Medical & Pharmacy', 
    'Restaurant & Café', 
    'Hardware & Sanitary',
    'General Retail'
  ];

  // Mock Upload Image
  const handleMockLogoUpload = () => {
    const url = prompt('Please enter a mock business logo image URL (or leave blank to use the beautiful auto logo):');
    if (url !== null) {
      setBLogo(url);
    }
  };

  return (
    <div className="fade-in grid grid-cols-1 xl:grid-cols-12 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* LEFT COLUMN: BUSINESS INFORMATION FORM (7 cols) */}
      <div className="xl:col-span-7 flex flex-col gap-6" style={{ gridColumn: 'span 2' }}>
        <div className="glass-panel p-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-500" /> Business Settings Setup
          </h3>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4 text-sm text-slate-700 dark:text-slate-300">
            {/* Logo Preview & Upload */}
            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
              <img 
                src={bLogo || generateDefaultLogo(bName)} 
                alt="Business Logo" 
                className="w-20 h-20 rounded-xl object-cover border bg-white"
              />
              <div>
                <span className="font-bold text-xs text-slate-500 block">Business Logo Banner</span>
                <button 
                  type="button" 
                  onClick={handleMockLogoUpload} 
                  className="btn-secondary py-1.5 px-3 text-xs mt-2"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload Custom Logo
                </button>
                <p className="text-[10px] text-slate-400 mt-1">If no image uploaded, an SVG logo will be automatically generated.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Business Trade Name *</label>
                <input 
                  type="text" 
                  value={bName} 
                  onChange={(e) => setBName(e.target.value)} 
                  required
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Proprietor / Owner Name *</label>
                <input 
                  type="text" 
                  value={bOwner} 
                  onChange={(e) => setBOwner(e.target.value)} 
                  required
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">GSTIN Registration *</label>
                <input 
                  type="text" 
                  value={bGst} 
                  onChange={(e) => setBGst(e.target.value)} 
                  required
                  placeholder="e.g. 27AAAAA1111A1Z1"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg uppercase"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Business Category</label>
                <select 
                  value={bCategory} 
                  onChange={(e) => setBCategory(e.target.value)}
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Billing Contact Number *</label>
                <input 
                  type="tel" 
                  value={bMobile} 
                  onChange={(e) => setBMobile(e.target.value)} 
                  required
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Billing Support Email *</label>
                <input 
                  type="email" 
                  value={bEmail} 
                  onChange={(e) => setBEmail(e.target.value)} 
                  required
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-xs text-slate-500">Physical Store Address *</label>
              <textarea 
                value={bAddress} 
                onChange={(e) => setBAddress(e.target.value)} 
                required
                rows="3"
                className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
              />
            </div>

            <div className="flex items-center gap-4 mt-2">
              <button type="submit" className="btn-primary py-3 px-6">
                <Save className="w-4.5 h-4.5" /> Save Business Profile
              </button>
              {isSavedNotify && (
                <span className="text-emerald-500 text-xs font-semibold flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Changes applied!
                </span>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: SIMULATED STAFF SESSION SWITCHER (5 cols) */}
      <div className="flex flex-col gap-6">
        {/* OPERATOR SIMULATOR */}
        <div className="glass-panel p-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-sky-500" /> Active Session Switcher
          </h3>
          <p className="text-slate-400 text-xs mb-4">SmartBill Pro India supports Role-Based Access Control (RBAC). Switch roles below to see how permissions restrict dashboards, product deletes, and trash access.</p>

          <div className="space-y-3">
            {staffMembers.map(staff => (
              <div 
                key={staff.role} 
                onClick={() => handleSwitchOperator(staff)}
                className={`border p-4 rounded-xl flex justify-between items-center cursor-pointer transition ${
                  currentUser.role === staff.role 
                    ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/40 shadow-md ring-2 ring-sky-500/20' 
                    : 'border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                }`}
              >
                <div>
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{staff.name}</div>
                  <span className="text-slate-400 text-[10px] block mt-0.5">{staff.email}</span>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    staff.role === 'Owner' 
                      ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-600' 
                      : staff.role === 'Manager' 
                        ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                  }`}>
                    {staff.role}
                  </span>
                  {currentUser.role === staff.role && (
                    <span className="text-[10px] text-sky-500 font-extrabold flex items-center gap-1">
                      <Power className="w-3 h-3" /> Logged In
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ROLE RULES GUIDELINES */}
        <div className="glass-panel p-6 border-l-4 border-l-sky-500 bg-sky-50/30 dark:bg-sky-950/20 text-xs">
          <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-1 mb-2">
            <ShieldCheck className="w-4.5 h-4.5 text-sky-500" /> RBAC Permissions Matrix
          </h4>
          <ul className="space-y-2 text-slate-500 dark:text-slate-400">
            <li className="flex gap-1.5"><Info className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" /> <strong>Owner:</strong> Full access to all systems, revenue stats, product changes, trash bins, and restore features.</li>
            <li className="flex gap-1.5"><Info className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" /> <strong>Manager:</strong> Can review dashboard, insert stock adjustments, edit prices, delete items. Cannot restore trashed invoices.</li>
            <li className="flex gap-1.5"><Info className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" /> <strong>Cashier:</strong> Access restricted to create invoices, customer records, and checkout logs. Blocked from system configs and delete processes.</li>
          </ul>
        </div>
      </div>

    </div>
  );
}
