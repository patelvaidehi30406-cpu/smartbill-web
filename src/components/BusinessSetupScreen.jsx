import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Building2, Save, ArrowRight, Upload } from 'lucide-react';

export default function BusinessSetupScreen({ onSetupComplete }) {
  const { businessProfile, setBusinessProfile, generateDefaultLogo, addAuditLog } = useContext(AppContext);

  // Form States initialized from default context values
  const [name, setName] = useState(businessProfile.name || '');
  const [owner, setOwner] = useState(businessProfile.owner || '');
  const [gst, setGst] = useState(businessProfile.gstNumber || '');
  const [address, setAddress] = useState(businessProfile.address || '');
  const [phone, setPhone] = useState(businessProfile.mobile || '');
  const [email, setEmail] = useState(businessProfile.email || '');
  const [category, setCategory] = useState(businessProfile.category || 'Clothing & Garments');
  const [logo, setLogo] = useState(businessProfile.logo || '');

  const categories = [
    'Clothing & Garments', 
    'Grocery & Provision', 
    'Electronics & Mobiles', 
    'Medical & Pharmacy', 
    'Restaurant & Café', 
    'Hardware & Sanitary',
    'General Retail'
  ];

  const handleMockLogo = () => {
    const url = prompt('Enter a mock logo image URL (or leave blank to auto-generate beautiful branding initials):');
    if (url !== null) {
      setLogo(url);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !owner || !address) return alert('Name, Owner, and Store Address are required!');

    const updatedProfile = {
      name,
      owner,
      gstNumber: gst || 'N/A (Non-GST)',
      address,
      mobile: phone || '9876543210',
      email: email || 'store@smartbill.in',
      category,
      logo
    };

    setBusinessProfile(updatedProfile);
    addAuditLog(`Business setup completed: registered "${name}" (${category})`);
    onSetupComplete();
  };

  return (
    <div className="slide-in py-4">
      {/* Step Indicator Header */}
      <div className="mb-6">
        <span className="text-[10px] text-sky-500 font-extrabold uppercase tracking-wider block">Step 2 of 2</span>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5 mt-1">
          <Building2 className="w-5 h-5 text-sky-500" /> Business Profile Setup
        </h2>
        <p className="text-slate-400 text-xs mt-0.5">Please specify your business particulars to start generating tax-compliant invoices.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs text-slate-700 dark:text-slate-350">
        
        {/* Dynamic Logo Uploader preview */}
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
          <img 
            src={logo || generateDefaultLogo(name || 'My Trade')} 
            alt="Store Logo" 
            className="w-14 h-14 rounded-xl object-cover border bg-white"
          />
          <div className="flex-1">
            <span className="font-bold text-[10px] text-slate-400 block">STORE LOGO</span>
            <button 
              type="button" 
              onClick={handleMockLogo}
              className="btn-secondary py-1 px-2.5 text-[10px] mt-1.5 flex items-center gap-1"
            >
              <Upload className="w-3 h-3" /> Upload Logo URL
            </button>
          </div>
        </div>

        {/* Business Name */}
        <div className="flex flex-col gap-1">
          <label className="font-bold text-slate-500">Business Name (Trade Name) *</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required
            placeholder="e.g. SmartBill Electronics"
            className="p-2"
          />
        </div>

        {/* Owner & GST */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-500">Owner Name *</label>
            <input 
              type="text" 
              value={owner} 
              onChange={(e) => setOwner(e.target.value)} 
              required
              placeholder="e.g. Rajiv Mehta"
              className="p-2"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-500">GSTIN Registration</label>
            <input 
              type="text" 
              value={gst} 
              onChange={(e) => setGst(e.target.value)} 
              placeholder="e.g. 27AAAAA1111A1Z1"
              className="p-2 uppercase"
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-500">Phone Number *</label>
            <input 
              type="tel" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required
              className="p-2"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-500">Business Category</label>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              className="p-2 bg-slate-50 dark:bg-slate-800"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1">
          <label className="font-bold text-slate-500">Support Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="e.g. manager@mybusiness.in"
            className="p-2"
          />
        </div>

        {/* Address */}
        <div className="flex flex-col gap-1">
          <label className="font-bold text-slate-500">Store Address *</label>
          <textarea 
            value={address} 
            onChange={(e) => setBAddress(e.target.value)} 
            required
            rows="2"
            placeholder="Shop No, Building, Street, State, Pincode"
            className="p-2 resize-none"
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        {/* Submit */}
        <button type="submit" className="btn-primary w-full mt-2 py-3">
          Launch SmartBill Pro <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
