import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  BrainCircuit, 
  LineChart, 
  ChevronRight, 
  AlertTriangle,
  Lightbulb,
  Plus,
  TrendingUp,
  Tag
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Area, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

export default function AiHub() {
  const { invoices, products, businessProfile, addInvoice, addAuditLog } = useContext(AppContext);

  // --- Voice Billing State ---
  const [isListening, setIsListening] = useState(false);
  const [voiceCommand, setVoiceCommand] = useState('');
  const [voiceResult, setVoiceResult] = useState(null);

  // --- Expense Tracker State ---
  const [expenses, setExpenses] = useState([
    { id: 1, title: 'Shop Electricity Bill', category: 'Utilities', amount: 3500, date: '2026-07-25' },
    { id: 2, title: 'Store Assistant Salary', category: 'Salaries', amount: 15000, date: '2026-07-28' },
    { id: 3, title: 'Cotton garments restocking', category: 'Inventory Purchase', amount: 8000, date: '2026-07-28' }
  ]);
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState('Utilities');
  const [expAmt, setExpAmt] = useState('');

  // --- AI Sales Prediction Chart Data (Historical + Forecast) ---
  const getSalesForecastData = () => {
    // 3 months historical, 3 months AI projection
    return [
      { name: 'May', Historical: 18000, Projection: null },
      { name: 'Jun', Historical: 24000, Projection: null },
      { name: 'Jul (Current)', Historical: 29000, Projection: 29000 },
      { name: 'Aug (Forecast)', Historical: null, Projection: 35000 },
      { name: 'Sep (Forecast)', Historical: null, Projection: 39000 },
      { name: 'Oct (Forecast)', Historical: null, Projection: 44000 }
    ];
  };

  const forecastData = getSalesForecastData();

  // --- Voice Billing Simulation Core Logic ---
  const triggerVoiceListen = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setVoiceCommand('Listening...');

    const sampleCommands = [
      'add 2 Premium Wireless Earbuds for Amit Sharma',
      'bill 1 Designer Cotton Kurti and 1 green tea for Pooja Patel',
      'add 5 USB-C Fast Charging Cable to guest customer'
    ];

    const randomCommand = sampleCommands[Math.floor(Math.random() * sampleCommands.length)];

    setTimeout(() => {
      setVoiceCommand(`"${randomCommand}"`);
      setIsListening(false);
      
      // Parse Voice Command simulation
      let matchedCust = 'Amit Sharma';
      let matchedItems = [];

      if (randomCommand.includes('Amit Sharma')) {
        matchedCust = 'Amit Sharma';
        matchedItems = [{ name: 'Premium Wireless Earbuds', qty: 2, price: 2499, total: 4998 }];
      } else if (randomCommand.includes('Pooja Patel')) {
        matchedCust = 'Pooja Patel';
        matchedItems = [
          { name: 'Designer Cotton Kurti', qty: 1, price: 1200, total: 1200 },
          { name: 'Organic Green Tea (250g)', qty: 1, price: 350, total: 350 }
        ];
      } else {
        matchedCust = 'Guest Customer';
        matchedItems = [{ name: 'USB-C Fast Charging Cable', qty: 5, price: 499, total: 2495 }];
      }

      setVoiceResult({
        customer: matchedCust,
        items: matchedItems,
        total: matchedItems.reduce((s, i) => s + i.total, 0)
      });
    }, 2500);
  };

  const handleApplyVoiceInvoice = () => {
    if (!voiceResult) return;

    // Simulate direct invoice creation
    const newInvoice = {
      customerId: null,
      customerName: voiceResult.customer,
      customerMobile: '9988776655',
      customerGst: '',
      products: voiceResult.items.map(item => ({
        id: 'p_voice',
        name: item.name,
        price: item.price,
        quantity: item.qty,
        discount: 0,
        gst: 18
      })),
      cgst: (voiceResult.total * 0.09),
      sgst: (voiceResult.total * 0.09),
      igst: 0,
      totalAmount: voiceResult.total * 1.18,
      paymentMode: 'UPI',
      paymentStatus: 'Paid'
    };

    addInvoice(newInvoice);
    addAuditLog(`Created Invoice via AI Voice Billing for ${voiceResult.customer}`);
    alert('Voice-generated bill has been added to History!');
    setVoiceResult(null);
    setVoiceCommand('');
  };

  // --- Dynamic Category-based AI Tips ---
  const getCategoryTips = () => {
    const cat = businessProfile.category.toLowerCase();
    if (cat.includes('clothing') || cat.includes('garments')) {
      return [
        'Stock Turnover Rate: Linen and cotton shirts are showing 45% faster sales in Northern states. Restock early.',
        'Bundling Strategy: Pairing Kurtis with matching leggings can boost average checkout cart values by 23%.'
      ];
    } else if (cat.includes('medical') || cat.includes('pharmacy')) {
      return [
        'Inventory Expiry Warning: 14 boxes of Crocin in Rack B are expiring in 45 days. Place on primary shelf.',
        'Alternative generic brand recommendations for high-priced antibiotics can increase margins by 18%.'
      ];
    } else {
      return [
        'Demand spikes: Weekend sales show a 30% rise between 6:00 PM and 9:00 PM. Optimize billing cashier queues.',
        'High Margin Tip: Accessory cross-sales (cases, chargers) generate 40% net profits compared to 8% on base goods.'
      ];
    }
  };

  const aiTips = getCategoryTips();

  // --- Save Expense ---
  const handleSaveExpense = (e) => {
    e.preventDefault();
    if (!expTitle || !expAmt) return;

    const newExp = {
      id: Date.now(),
      title: expTitle,
      category: expCat,
      amount: parseFloat(expAmt) || 0,
      date: new Date().toISOString().split('T')[0]
    };

    setExpenses(prev => [newExp, ...prev]);
    addAuditLog(`Recorded Business Expense: ${expTitle} (₹${newExp.amount})`);
    setExpTitle('');
    setExpAmt('');
  };

  return (
    <div className="fade-in flex flex-col gap-6">
      {/* Page Info */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-sky-500" /> SmartBill AI Intelligence Hub
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Deploy speech processing, inventory forecasts, expense audits, and business coach engines</p>
      </div>

      {/* TOP ROW: VOICE BILLING & FORECASTING */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* AI VOICE BILLING (7 cols) */}
        <div className="xl:col-span-7 glass-panel p-6 flex flex-col justify-between" style={{ gridColumn: 'span 2' }}>
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5 mb-2">
              <Mic className="w-5 h-5 text-sky-500" /> Natural Language Voice Billing (NLP)
            </h3>
            <p className="text-slate-400 text-xs mb-6">Talk directly to SmartBill. The AI parses the speech script and populates the client name and billing cart instantly.</p>
            
            <div className="flex flex-col items-center bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 justify-center min-h-36">
              <button 
                onClick={triggerVoiceListen}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition shadow-lg ${
                  isListening 
                    ? 'bg-rose-500 text-white pulse-glow' 
                    : 'bg-sky-500 text-white hover:bg-sky-600'
                }`}
              >
                {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>
              
              <div className="mt-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-300 italic min-h-[20px]">
                {voiceCommand || 'Click microphone to simulate speaking command...'}
              </div>
            </div>

            {/* Parse Result Preview */}
            {voiceResult && (
              <div className="mt-6 bg-sky-50/50 dark:bg-sky-955/20 border border-sky-100 dark:border-sky-900/60 p-4 rounded-xl">
                <span className="font-extrabold text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider block mb-2">AI Processing Results</span>
                <div className="text-xs space-y-2 text-slate-600 dark:text-slate-350">
                  <div><strong>Customer:</strong> {voiceResult.customer}</div>
                  <div>
                    <strong>Items Parsed:</strong>
                    <ul className="list-disc pl-4 mt-1 space-y-1">
                      {voiceResult.items.map((i, idx) => (
                        <li key={idx}>{i.name} (Qty: {i.qty}) @ ₹{i.price}/ea</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t font-bold text-slate-800 dark:text-white flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{voiceResult.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => setVoiceResult(null)}
                    className="btn-secondary py-1.5 text-xs flex-1 justify-center"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handleApplyVoiceInvoice}
                    className="btn-primary py-1.5 text-xs flex-[2] justify-center"
                  >
                    Confirm & Save Bill
                  </button>
                </div>
              </div>
            )}
          </div>

          <span className="text-[10px] text-slate-400 block mt-6">Supported commands: "add [qty] [product] for [customer name]"</span>
        </div>

        {/* AI SALES FORECAST CHART (5 cols) */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5 mb-2">
              <LineChart className="w-5 h-5 text-sky-500" /> Smart Revenue Forecasting
            </h3>
            <p className="text-slate-400 text-xs mb-4">AI engines review historical receipts and chart seasonal predictions for the upcoming quarter.</p>
            
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecastData}>
                  <defs>
                    <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip />
                  <Area type="monotone" dataKey="Historical" stroke="#0EA5E9" strokeWidth={2} fillOpacity={1} fill="url(#colorHist)" />
                  <Line type="dashed" strokeDasharray="5 5" dataKey="Projection" stroke="#10B981" strokeWidth={3} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-sky-50/50 dark:bg-sky-950/20 p-3 rounded-xl border border-sky-100 dark:border-sky-900/60 text-[10px] text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1.5 mt-2">
            <TrendingUp className="w-4 h-4" /> AI predicts a +20.6% revenue growth next month due to holiday demand spikes.
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: STOCK FORECASTS, TIPS, & EXPENSES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        
        {/* EXPENSE AUDITOR & TRACKER */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5 mb-2">
              <BrainCircuit className="w-5 h-5 text-sky-500" /> AI Expense Tracker
            </h3>
            <p className="text-slate-400 text-xs mb-4">Input business expenses. AI automatically categorizes and audits expenditure leaks.</p>

            <form onSubmit={handleSaveExpense} className="flex flex-col gap-3 text-xs mb-4">
              <input 
                type="text" 
                placeholder="Expense description (e.g. Rent)"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                required
                className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <select 
                  value={expCat} 
                  onChange={(e) => setExpCat(e.target.value)}
                  className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option>Utilities</option>
                  <option>Salaries</option>
                  <option>Inventory Purchase</option>
                  <option>Rent & Taxes</option>
                  <option>Marketing</option>
                </select>
                <input 
                  type="number" 
                  placeholder="Amount (₹)"
                  value={expAmt}
                  onChange={(e) => setExpAmt(e.target.value)}
                  required
                  className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-right"
                />
              </div>
              <button type="submit" className="btn-primary py-2 justify-center"><Plus className="w-4 h-4" /> Add Expense</button>
            </form>

            {/* Expense List */}
            <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
              {expenses.map(exp => (
                <div key={exp.id} className="flex justify-between items-center text-xs border-b pb-1">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block">{exp.title}</span>
                    <span className="text-[10px] text-slate-400">{exp.category}</span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-white">₹{exp.amount}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="text-[10px] text-amber-500 font-semibold bg-amber-50/50 dark:bg-amber-955/20 border-l-4 border-amber-500 p-2.5 rounded mt-4">
            Alert: Salaries represent 55% of operating costs. P&L optimization is recommended.
          </div>
        </div>

        {/* SMART INVENTORY FORECASTS */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-1.5 mb-2">
              <AlertTriangle className="w-5 h-5 text-sky-500" /> Smart Stock Predictions
            </h3>
            <p className="text-slate-400 text-xs mb-4">Predicted stock exhaustion times and recommended replacement orders.</p>

            <div className="space-y-3 text-xs">
              <div className="border border-slate-100 dark:border-slate-800 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-200 block">Premium Wireless Earbuds</span>
                  <span className="text-slate-400 text-[10px] block mt-0.5">Exhaustion: 12 days (Aug 9)</span>
                </div>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-600 px-2 py-0.5 rounded text-[10px] font-bold">Order +30</span>
              </div>
              <div className="border border-slate-100 dark:border-slate-800 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-200 block">Designer Cotton Kurti</span>
                  <span className="text-slate-400 text-[10px] block mt-0.5">Exhaustion: 2 days (July 30)</span>
                </div>
                <span className="bg-rose-100 dark:bg-rose-955 text-rose-600 px-2 py-0.5 rounded text-[10px] font-bold">Order +50</span>
              </div>
              <div className="border border-slate-100 dark:border-slate-800 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-200 block">USB-C Charging Cable</span>
                  <span className="text-slate-400 text-[10px] block mt-0.5">Exhaustion: 8 days (Aug 5)</span>
                </div>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-600 px-2 py-0.5 rounded text-[10px] font-bold">Order +15</span>
              </div>
            </div>
          </div>

          <span className="text-[10px] text-slate-400 block mt-4">Predictions compiled using daily checkout velocities.</span>
        </div>

        {/* AI MSME BUSINESS TIPS COACH */}
        <div className="glass-panel p-6 flex flex-col justify-between bg-sky-500 text-white">
          <div>
            <h3 className="text-md font-bold flex items-center gap-1.5 mb-2">
              <Lightbulb className="w-5 h-5 text-yellow-300" /> AI Coach Advice of the Day
            </h3>
            <p className="text-sky-100 text-xs mb-6">Smart tips tailored to your chosen trade category: <span className="font-semibold">{businessProfile.category}</span>.</p>

            <div className="space-y-4 text-xs">
              {aiTips.map((tip, idx) => (
                <div key={idx} className="flex gap-2 items-start bg-white/10 p-3.5 rounded-xl border border-white/10 leading-relaxed font-semibold">
                  <ChevronRight className="w-4 h-4 text-yellow-300 flex-shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          <span className="text-[10px] text-sky-200 mt-6 block">Custom advice regenerates on profile category adjustments.</span>
        </div>

      </div>

    </div>
  );
}
