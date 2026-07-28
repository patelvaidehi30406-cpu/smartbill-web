import React, { createContext, useState, useEffect, useCallback } from 'react';

export const AppContext = createContext();

// Dynamic Default Logo Generator
const generateDefaultLogo = (businessName) => {
  const initials = businessName ? businessName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'SB';
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230EA5E9"/><text x="50" y="55" font-family="'Outfit', sans-serif" font-size="36" font-weight="bold" fill="white" dom-align="center" text-anchor="middle" alignment-baseline="middle">${initials}</text></svg>`;
};

// ── Account Registry (shared across all users) ──
const getRegisteredAccounts = () => {
  try { return JSON.parse(localStorage.getItem('sb_accounts') || '[]'); }
  catch { return []; }
};
const saveRegisteredAccounts = (accounts) => {
  localStorage.setItem('sb_accounts', JSON.stringify(accounts));
};

// ── Per-User Scoped Storage ──
const userKey = (userId, key) => `sb_${key}_${userId}`;

const loadUserData = (userId, key, fallback) => {
  try {
    const raw = localStorage.getItem(userKey(userId, key));
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

const saveUserData = (userId, key, data) => {
  localStorage.setItem(userKey(userId, key), JSON.stringify(data));
};

// ── Default Seed Data for NEW users ──
const makeSeedProducts = () => [
  { id: 'p1', name: 'Premium Wireless Earbuds', price: 2499, stock: 45, unit: 'Piece', gst: 18, hsn: '85183000', barcode: '8901234567890', image: '' },
  { id: 'p2', name: 'Organic Green Tea (250g)', price: 350, stock: 12, unit: 'Pack', gst: 5, hsn: '09021000', barcode: '8909876543210', image: '' },
  { id: 'p3', name: 'Designer Cotton Kurti', price: 1200, stock: 3, unit: 'Piece', gst: 12, hsn: '62089190', barcode: '8905647382910', image: '' },
  { id: 'p4', name: 'USB-C Fast Charging Cable', price: 499, stock: 8, unit: 'Piece', gst: 18, hsn: '85444220', barcode: '8907865432109', image: '' },
];

const makeSeedCustomers = () => [
  { id: 'c1', name: 'Amit Sharma', mobile: '9988776655', address: 'B-402, Shanti Vihar, Mumbai', gstNumber: '', balance: 0 },
  { id: 'c2', name: 'Pooja Patel', mobile: '9123456789', address: '12, Gokul Society, Navi Mumbai', gstNumber: '', balance: 0 },
];

const makeDefaultBusiness = (userName, userEmail) => ({
  name: userName ? `${userName}'s Store` : 'My Business',
  owner: userName || '',
  gstNumber: '',
  address: '',
  mobile: '',
  email: userEmail || '',
  logo: '',
  category: 'Clothing',
});

export const AppProvider = ({ children }) => {
  // ── Auth State ──
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('sb_authenticated') === 'true';
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sb_session_user');
    return saved ? JSON.parse(saved) : null;
  });

  // ── Per-User Data State ──
  const uid = currentUser?.id || '__none__';

  const [businessProfile, setBusinessProfileState] = useState(() =>
    loadUserData(uid, 'business', makeDefaultBusiness(currentUser?.name, currentUser?.email))
  );
  const [products, setProducts] = useState(() =>
    loadUserData(uid, 'products', makeSeedProducts())
  );
  const [customers, setCustomers] = useState(() =>
    loadUserData(uid, 'customers', makeSeedCustomers())
  );
  const [invoices, setInvoices] = useState(() =>
    loadUserData(uid, 'invoices', [])
  );
  const [trashInvoices, setTrashInvoices] = useState(() =>
    loadUserData(uid, 'trash', [])
  );
  const [auditLogs, setAuditLogs] = useState(() =>
    loadUserData(uid, 'logs', [])
  );

  const [darkMode, setDarkModeState] = useState(() =>
    localStorage.getItem('sb_dark_mode') === 'true'
  );
  const [isCloudSynced, setIsCloudSynced] = useState(true);

  // Custom setter wrappers to save immediately to scoped localstorage
  const setBusinessProfile = (profile) => {
    setBusinessProfileState(profile);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'business', profile);
    }
  };

  const setDarkMode = (val) => {
    setDarkModeState(val);
    localStorage.setItem('sb_dark_mode', val);
    if (val) document.documentElement.classList.add('dark-mode');
    else document.documentElement.classList.remove('dark-mode');
  };

  // ── Reload all data when user changes ──
  const loadAllUserData = useCallback((userId, user) => {
    setBusinessProfileState(loadUserData(userId, 'business', makeDefaultBusiness(user?.name, user?.email)));
    setProducts(loadUserData(userId, 'products', makeSeedProducts()));
    setCustomers(loadUserData(userId, 'customers', makeSeedCustomers()));
    setInvoices(loadUserData(userId, 'invoices', []));
    setTrashInvoices(loadUserData(userId, 'trash', []));
    setAuditLogs(loadUserData(userId, 'logs', []));
  }, []);

  // ── Auth Functions ──
  const _setSession = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('sb_session_user', JSON.stringify(user));
    localStorage.setItem('sb_authenticated', 'true');
    loadAllUserData(user.id, user);
  };

  const signUpWithEmail = (name, email, password) => {
    const accounts = getRegisteredAccounts();
    if (accounts.find(a => a.email === email)) {
      return { success: false, error: 'This email is already registered. Please Sign In.' };
    }
    const newUser = {
      id: 'user_' + Date.now(),
      name, email, password, role: 'Owner',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0EA5E9&color=fff`,
      createdAt: new Date().toISOString(),
    };
    accounts.push(newUser);
    saveRegisteredAccounts(accounts);

    // Initialize fresh data for this new user in storage immediately
    const userId = newUser.id;
    saveUserData(userId, 'business', makeDefaultBusiness(name, email));
    saveUserData(userId, 'products', makeSeedProducts());
    saveUserData(userId, 'customers', makeSeedCustomers());
    saveUserData(userId, 'invoices', []);
    saveUserData(userId, 'trash', []);
    saveUserData(userId, 'logs', []);

    const { password: _, ...safeUser } = newUser;
    _setSession(safeUser);
    return { success: true };
  };

  const signInWithEmail = (email, password) => {
    const accounts = getRegisteredAccounts();
    const user = accounts.find(a => a.email === email && a.password === password);
    if (!user) return { success: false, error: 'Invalid email or password.' };
    const { password: _, ...safeUser } = user;
    _setSession(safeUser);
    return { success: true };
  };

  const signInWithGoogle = (googleName, googleEmail) => {
    const accounts = getRegisteredAccounts();
    let user = accounts.find(a => a.email === googleEmail);
    if (!user) {
      user = {
        id: 'user_g_' + Date.now(),
        name: googleName, email: googleEmail, password: null, role: 'Owner',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(googleName)}&background=0EA5E9&color=fff`,
        provider: 'google', createdAt: new Date().toISOString(),
      };
      accounts.push(user);
      saveRegisteredAccounts(accounts);
      
      // Initialize fresh data for new Google user in storage
      saveUserData(user.id, 'business', makeDefaultBusiness(googleName, googleEmail));
      saveUserData(user.id, 'products', makeSeedProducts());
      saveUserData(user.id, 'customers', makeSeedCustomers());
      saveUserData(user.id, 'invoices', []);
      saveUserData(user.id, 'trash', []);
      saveUserData(user.id, 'logs', []);
    }
    const { password: _, ...safeUser } = user;
    _setSession(safeUser);
    return { success: true };
  };

  const logout = () => {
    // Save current values to storage one final time
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'business', businessProfile);
      saveUserData(currentUser.id, 'products', products);
      saveUserData(currentUser.id, 'customers', customers);
      saveUserData(currentUser.id, 'invoices', invoices);
      saveUserData(currentUser.id, 'trash', trashInvoices);
      saveUserData(currentUser.id, 'logs', auditLogs);
    }

    // Reset memory state immediately to completely blank
    setBusinessProfileState(makeDefaultBusiness('', ''));
    setProducts([]);
    setCustomers([]);
    setInvoices([]);
    setTrashInvoices([]);
    setAuditLogs([]);

    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('sb_session_user');
    localStorage.removeItem('sb_authenticated');
  };

  // ── Audit Log ──
  const addAuditLog = (action, userName, userRole) => {
    const uName = userName || currentUser?.name || 'System';
    const uRole = userRole || currentUser?.role || 'System';
    const next = [{ id: 'log_' + Date.now(), timestamp: new Date().toISOString(), action, user: uName, role: uRole }, ...auditLogs];
    setAuditLogs(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'logs', next);
    }
    setIsCloudSynced(false);
  };

  // ── Product Operations ──
  const addProduct = (product) => {
    const np = { ...product, id: 'p_' + Date.now(), price: parseFloat(product.price) || 0, stock: parseInt(product.stock) || 0, gst: parseFloat(product.gst) || 0 };
    const next = [np, ...products];
    setProducts(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'products', next);
    }
    addAuditLog(`Added Product "${np.name}"`);
  };

  const updateProduct = (up) => {
    const next = products.map(p => p.id === up.id ? { ...up, price: parseFloat(up.price) || 0, stock: parseInt(up.stock) || 0, gst: parseFloat(up.gst) || 0 } : p);
    setProducts(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'products', next);
    }
    addAuditLog(`Updated Product "${up.name}"`);
  };

  const deleteProduct = (id) => {
    const p = products.find(x => x.id === id);
    const next = products.filter(x => x.id !== id);
    setProducts(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'products', next);
    }
    if (p) addAuditLog(`Deleted Product "${p.name}"`);
  };

  const updateStock = (id, amount, isIn = true) => {
    const next = products.map(p => {
      if (p.id === id) {
        const ns = isIn ? p.stock + amount : p.stock - amount;
        addAuditLog(`Stock ${isIn ? 'In' : 'Out'} "${p.name}" (Qty: ${amount})`);
        return { ...p, stock: Math.max(0, ns) };
      }
      return p;
    });
    setProducts(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'products', next);
    }
  };

  // ── Customer Operations ──
  const addCustomer = (c) => {
    const nc = { ...c, id: 'c_' + Date.now(), balance: parseFloat(c.balance) || 0 };
    const next = [nc, ...customers];
    setCustomers(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'customers', next);
    }
    addAuditLog(`Registered Customer "${nc.name}"`);
  };

  const updateCustomer = (uc) => {
    const next = customers.map(c => c.id === uc.id ? { ...uc, balance: parseFloat(uc.balance) || 0 } : c);
    setCustomers(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'customers', next);
    }
    addAuditLog(`Updated Customer "${uc.name}"`);
  };

  const deleteCustomer = (id) => {
    const c = customers.find(x => x.id === id);
    const next = customers.filter(x => x.id !== id);
    setCustomers(next);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'customers', next);
    }
    if (c) addAuditLog(`Deleted Customer "${c.name}"`);
  };

  // ── Billing Operations ──
  const addInvoice = (inv) => {
    const ni = {
      ...inv, id: 'inv_' + Date.now(),
      invoiceNumber: `SBI-${new Date().getFullYear()}-${String(invoices.length + trashInvoices.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString(),
      createdBy: currentUser?.name || 'Guest',
    };

    // Calculate product stock updates
    const updatedProducts = products.map(p => {
      const item = ni.products.find(prod => prod.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.quantity) } : p;
    });
    setProducts(updatedProducts);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'products', updatedProducts);
    }

    // Calculate customer balance updates
    let updatedCustomers = customers;
    if (ni.customerId) {
      updatedCustomers = customers.map(c => {
        if (c.id === ni.customerId && ni.paymentStatus !== 'Paid') return { ...c, balance: c.balance + ni.totalAmount };
        return c;
      });
      setCustomers(updatedCustomers);
      if (currentUser?.id) {
        saveUserData(currentUser.id, 'customers', updatedCustomers);
      }
    }

    const nextInvoices = [ni, ...invoices];
    setInvoices(nextInvoices);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'invoices', nextInvoices);
    }

    addAuditLog(`Created Invoice ${ni.invoiceNumber} for ${ni.customerName} (₹${ni.totalAmount.toFixed(2)})`);
  };

  const deleteInvoiceToTrash = (id) => {
    const inv = invoices.find(x => x.id === id);
    if (!inv) return;
    const nextInvoices = invoices.filter(x => x.id !== id);
    const nextTrash = [{ ...inv, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System' }, ...trashInvoices];
    
    setInvoices(nextInvoices);
    setTrashInvoices(nextTrash);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'invoices', nextInvoices);
      saveUserData(currentUser.id, 'trash', nextTrash);
    }
    addAuditLog(`Deleted Invoice ${inv.invoiceNumber} to Trash`);
  };

  const restoreInvoiceFromTrash = (id) => {
    const inv = trashInvoices.find(x => x.id === id);
    if (!inv) return;
    const { deletedAt, deletedBy, ...restored } = inv;
    const nextTrash = trashInvoices.filter(x => x.id !== id);
    const nextInvoices = [restored, ...invoices];

    setTrashInvoices(nextTrash);
    setInvoices(nextInvoices);
    if (currentUser?.id) {
      saveUserData(currentUser.id, 'trash', nextTrash);
      saveUserData(currentUser.id, 'invoices', nextInvoices);
    }
    addAuditLog(`Restored Invoice ${inv.invoiceNumber}`);
  };

  const triggerCloudSync = () => {
    setIsCloudSynced(false);
    setTimeout(() => setIsCloudSynced(true), 1500);
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated, currentUser, setCurrentUser,
      signUpWithEmail, signInWithEmail, signInWithGoogle, logout,
      businessProfile, setBusinessProfile, generateDefaultLogo,
      products, addProduct, updateProduct, deleteProduct, updateStock,
      customers, addCustomer, updateCustomer, deleteCustomer,
      invoices, addInvoice, deleteInvoiceToTrash,
      trashInvoices, restoreInvoiceFromTrash,
      auditLogs, addAuditLog,
      darkMode, setDarkMode,
      isCloudSynced, triggerCloudSync,
    }}>
      {children}
    </AppContext.Provider>
  );
};
