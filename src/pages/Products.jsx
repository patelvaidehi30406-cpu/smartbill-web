import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Barcode, 
  Image as ImageIcon,
  Tag,
  AlertTriangle,
  X
} from 'lucide-react';

export default function Products() {
  const { products, addProduct, updateProduct, deleteProduct, updateStock, currentUser } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  
  // Form States
  const [editMode, setEditMode] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [unit, setUnit] = useState('Piece');
  const [gst, setGst] = useState('18');
  const [hsn, setHsn] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState('');

  // Stock Adjustment States
  const [stockChangeProduct, setStockChangeProduct] = useState(null);
  const [stockAdjustAmount, setStockAdjustAmount] = useState('');
  const [isStockIn, setIsStockIn] = useState(true);

  // Permission Check
  const canModify = currentUser.role === 'Owner' || currentUser.role === 'Manager';

  const resetForm = () => {
    setName('');
    setPrice('');
    setStock('');
    setUnit('Piece');
    setGst('18');
    setHsn('');
    setBarcode('');
    setImage('');
    setSelectedProduct(null);
    setEditMode(false);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p) => {
    setSelectedProduct(p);
    setName(p.name);
    setPrice(p.price);
    setStock(p.stock);
    setUnit(p.unit);
    setGst(p.gst.toString());
    setHsn(p.hsn || '');
    setBarcode(p.barcode || '');
    setImage(p.image || '');
    setEditMode(true);
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name || !price) return alert('Name and Price are required!');

    const payload = {
      name,
      price: parseFloat(price),
      stock: parseInt(stock) || 0,
      unit,
      gst: parseFloat(gst),
      hsn,
      barcode: barcode || '890' + Math.floor(1000000000 + Math.random() * 9000000000), // auto fallback barcode
      image: image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150' // fallback placeholder image
    };

    if (editMode && selectedProduct) {
      updateProduct({ ...payload, id: selectedProduct.id });
    } else {
      addProduct(payload);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const handleOpenStockModal = (p) => {
    setStockChangeProduct(p);
    setStockAdjustAmount('');
    setIsStockIn(true);
    setIsStockModalOpen(true);
  };

  const handleSaveStockAdjustment = (e) => {
    e.preventDefault();
    const amount = parseInt(stockAdjustAmount);
    if (!amount || amount <= 0) return alert('Please enter a valid positive quantity!');
    
    updateStock(stockChangeProduct.id, amount, isStockIn);
    setIsStockModalOpen(false);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.barcode && p.barcode.includes(search)) ||
    (p.hsn && p.hsn.includes(search))
  );

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Product Inventory</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Manage items, barcodes, prices and stock levels</p>
        </div>
        {canModify && (
          <button onClick={handleOpenAddModal} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {/* Controls & Search */}
      <div className="glass-panel p-4 mb-6 flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
          <input 
            type="text" 
            placeholder="Search by Name, Barcode, or HSN Code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-700 dark:text-slate-200"
          />
        </div>
      </div>

      {/* Product List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {filteredProducts.map(p => (
          <div key={p.id} className="glass-panel p-5 flex flex-col justify-between relative group">
            {p.stock <= 5 && (
              <div className="absolute top-4 right-4 bg-amber-500 text-white p-1 rounded-full text-xs font-semibold flex items-center gap-1 px-2.5 shadow-sm pulse-glow">
                <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
              </div>
            )}
            
            <div className="flex gap-4">
              <img 
                src={p.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150'} 
                alt={p.name} 
                className="w-20 h-20 rounded-xl object-cover border border-slate-100 dark:border-slate-800"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-800 dark:text-white truncate" title={p.name}>{p.name}</h4>
                <div className="flex items-center gap-1.5 mt-1 text-slate-400 text-xs">
                  <Barcode className="w-3.5 h-3.5" />
                  <span className="truncate">{p.barcode}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-slate-400 text-xs">
                  <Tag className="w-3.5 h-3.5" />
                  <span>HSN: {p.hsn || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-end">
              <div>
                <span className="text-slate-400 text-xs block">Unit Price</span>
                <span className="font-extrabold text-lg text-slate-800 dark:text-white">₹{p.price.toFixed(2)}</span>
                <span className="text-slate-400 text-xs ml-1">({p.gst}% GST)</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 text-xs block">Stock</span>
                <span className={`font-bold text-sm ${p.stock <= 5 ? 'text-amber-500' : 'text-slate-700 dark:text-slate-300'}`}>
                  {p.stock} {p.unit}s
                </span>
              </div>
            </div>

            {/* Actions Panel */}
            <div className="mt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <button 
                onClick={() => handleOpenStockModal(p)} 
                className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center"
              >
                Stock In/Out
              </button>
              {canModify && (
                <>
                  <button 
                    onClick={() => handleOpenEditModal(p)} 
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-500 hover:border-sky-300"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => { if(confirm('Are you sure you want to delete this product?')) deleteProduct(p.id); }} 
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950 hover:text-rose-500 hover:border-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        {filteredProducts.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400">No products found. Please add products using the button at the top.</div>
        )}
      </div>

      {/* --- ADD / EDIT PRODUCT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl relative shadow-2xl">
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              {editMode ? 'Edit Product Profile' : 'Add New Product'}
            </h3>

            <form onSubmit={handleSave} className="flex flex-col gap-4 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Product Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  placeholder="e.g. Premium Wireless Earbuds"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Price (₹) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                    required
                    placeholder="e.g. 2499.00"
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Initial Stock *</label>
                  <input 
                    type="number" 
                    value={stock} 
                    onChange={(e) => setStock(e.target.value)} 
                    required
                    disabled={editMode}
                    placeholder="e.g. 50"
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Unit</label>
                  <select 
                    value={unit} 
                    onChange={(e) => setUnit(e.target.value)} 
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option>Piece</option>
                    <option>Kg</option>
                    <option>Meter</option>
                    <option>Pack</option>
                    <option>Strip</option>
                    <option>Litre</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">GST Rate (%)</label>
                  <select 
                    value={gst} 
                    onChange={(e) => setGst(e.target.value)} 
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="0">0% (GST Exempt)</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">HSN Code</label>
                  <input 
                    type="text" 
                    value={hsn} 
                    onChange={(e) => setHsn(e.target.value)} 
                    placeholder="e.g. 85183000"
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Barcode ID (Optional)</label>
                <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pr-3">
                  <input 
                    type="text" 
                    value={barcode} 
                    onChange={(e) => setBarcode(e.target.value)} 
                    placeholder="Auto-generated if left blank"
                    className="p-2.5 bg-transparent border-none flex-1 focus:outline-none"
                  />
                  <Barcode className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500 dark:text-slate-400">Product Image URL (Optional)</label>
                <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pr-3">
                  <input 
                    type="text" 
                    value={image} 
                    onChange={(e) => setImage(e.target.value)} 
                    placeholder="e.g. https://domain.com/item.jpg"
                    className="p-2.5 bg-transparent border-none flex-1 focus:outline-none"
                  />
                  <ImageIcon className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full justify-center mt-4 py-3">
                {editMode ? 'Update Product Details' : 'Add to Inventory'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- STOCK ADJUSTMENT MODAL --- */}
      {isStockModalOpen && stockChangeProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-sm p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl relative shadow-2xl">
            <button 
              onClick={() => setIsStockModalOpen(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Adjust Inventory Stock</h3>
            <p className="text-slate-400 text-xs mb-4">Item: <span className="font-semibold text-slate-700 dark:text-slate-200">{stockChangeProduct.name}</span></p>

            <form onSubmit={handleSaveStockAdjustment} className="flex flex-col gap-4 text-sm">
              <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <button 
                  type="button" 
                  onClick={() => setIsStockIn(true)} 
                  className={`flex-1 py-2 font-semibold text-xs flex items-center justify-center gap-1.5 transition ${isStockIn ? 'bg-sky-500 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
                >
                  <ArrowUp className="w-4 h-4" /> Stock In (Add)
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsStockIn(false)} 
                  className={`flex-1 py-2 font-semibold text-xs flex items-center justify-center gap-1.5 transition ${!isStockIn ? 'bg-amber-500 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
                >
                  <ArrowDown className="w-4 h-4" /> Stock Out (Remove)
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-xs text-slate-500">Adjustment Quantity ({stockChangeProduct.unit}s)</label>
                <input 
                  type="number" 
                  value={stockAdjustAmount} 
                  onChange={(e) => setStockAdjustAmount(e.target.value)} 
                  required
                  placeholder="e.g. 10"
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="text-xs text-slate-400">
                Current Stock: <span className="font-bold text-slate-700 dark:text-slate-300">{stockChangeProduct.stock}</span> | 
                New Stock: <span className="font-bold text-sky-500">{
                  isStockIn 
                    ? stockChangeProduct.stock + (parseInt(stockAdjustAmount) || 0) 
                    : Math.max(0, stockChangeProduct.stock - (parseInt(stockAdjustAmount) || 0))
                }</span>
              </div>

              <button type="submit" className="btn-primary w-full justify-center mt-2 py-2.5">
                Save Adjustment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
