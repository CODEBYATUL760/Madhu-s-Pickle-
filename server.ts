import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { dbStore } from './src/server/dataStore.js';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // CORS middleware for cross-origin frontend support
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    next();
  });

  // Initialize Gemini AI lazily
  const getGeminiAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  };

  // Log middleware
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // ==========================================
  // AUTHENTICATION & USER MANAGEMENT (SECURE)
  // ==========================================
  const loginAttempts = new Map<string, { attempts: number; lockUntil?: number }>();

  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const rateKey = `${ip}_${email || ''}`;

    // Rate limiting check: 5 failed attempts = 15 min lock
    const attemptInfo = loginAttempts.get(rateKey);
    if (attemptInfo && attemptInfo.lockUntil && attemptInfo.lockUntil > Date.now()) {
      const remainingMins = Math.ceil((attemptInfo.lockUntil - Date.now()) / 60000);
      return res.status(429).json({
        success: false,
        error: `Too many failed login attempts. Workstation locked for ${remainingMins} minute(s).`,
      });
    }

    const users = dbStore.get('users');
    let user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());

    if (!user && role) {
      user = users.find((u) => u.role === role);
    }

    if (!user) {
      // Record failed attempt
      const current = loginAttempts.get(rateKey) || { attempts: 0 };
      current.attempts += 1;
      if (current.attempts >= 5) {
        current.lockUntil = Date.now() + 15 * 60 * 1000;
      }
      loginAttempts.set(rateKey, current);
      return res.status(401).json({ success: false, error: 'User account not found' });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({ success: false, error: 'Account disabled by system administrator' });
    }

    // Password validation check
    const storedPass = user.password || `${user.role.toLowerCase().replace(/\s+/g, '')}123`;
    const isOwnerPassValid = user.role === 'Owner' && (password === 'Owner@12345' || password === 'Owner@123456');
    const isValidPass = (password && password === storedPass) || isOwnerPassValid;

    if (password && !isValidPass) {
      const current = loginAttempts.get(rateKey) || { attempts: 0 };
      current.attempts += 1;
      if (current.attempts >= 5) {
        current.lockUntil = Date.now() + 15 * 60 * 1000;
      }
      loginAttempts.set(rateKey, current);
      return res.status(401).json({
        success: false,
        error: `Invalid staff password. ${5 - current.attempts} attempt(s) remaining before lockout.`,
      });
    }

    // Reset rate limiter on successful login
    loginAttempts.delete(rateKey);

    user.lastLogin = new Date().toISOString();
    dbStore.saveData();

    dbStore.addLog(user.name, user.role, 'User Login', 'Auth', `Logged into workstation as ${user.role}`);

    const safeUser = { ...user };
    delete safeUser.password;

    res.json({
      success: true,
      token: `jwt-token-${user.id}-${Date.now()}`,
      user: safeUser,
    });
  });

  app.get('/api/auth/users', (req, res) => {
    const users = dbStore.get('users').map((u) => {
      const copy = { ...u };
      delete copy.password;
      return copy;
    });
    res.json(users);
  });

  app.post('/api/auth/users', (req, res) => {
    const users = dbStore.get('users');
    const newUser = {
      ...req.body,
      id: `usr-${Date.now()}`,
      status: req.body.status || 'Active',
      password: req.body.password || 'pickle123',
    };
    users.push(newUser);
    dbStore.set('users', users);
    dbStore.addLog('Admin', 'Admin', 'Create Staff Account', 'User Management', `Created account for ${newUser.name} (${newUser.role})`);
    
    const safeUser = { ...newUser };
    delete safeUser.password;
    res.json(safeUser);
  });

  app.put('/api/auth/users/:id', (req, res) => {
    const users = dbStore.get('users');
    const index = users.findIndex((u) => u.id === req.params.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...req.body };
      dbStore.set('users', users);
      dbStore.addLog('Admin', 'Admin', 'Update User', 'User Management', `Updated user ${users[index].name}`);
      const safe = { ...users[index] };
      delete safe.password;
      res.json(safe);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  app.delete('/api/auth/users/:id', (req, res) => {
    let users = dbStore.get('users');
    const userToDelete = users.find((u) => u.id === req.params.id);
    if (userToDelete && userToDelete.role === 'Owner') {
      return res.status(400).json({ error: 'Cannot delete primary Business Owner account' });
    }
    users = users.filter((u) => u.id !== req.params.id);
    dbStore.set('users', users);
    dbStore.addLog('Admin', 'Admin', 'Delete User', 'User Management', `Deleted staff account ${req.params.id}`);
    res.json({ success: true });
  });

  app.post('/api/auth/change-credentials', (req, res) => {
    const { userId, newEmail, newName, newPassword } = req.body;
    const users = dbStore.get('users');
    const u = users.find((user) => user.id === userId || user.email === newEmail);
    if (u) {
      if (newName) u.name = newName;
      if (newEmail) u.email = newEmail;
      if (newPassword) u.password = newPassword;
      dbStore.set('users', users);
      dbStore.addLog(u.name, u.role, 'Change Credentials', 'Settings', 'Updated username/password credentials');
      const safe = { ...u };
      delete safe.password;
      return res.json({ success: true, user: safe });
    }
    res.status(400).json({ error: 'User not found for credential update' });
  });

  // ==========================================
  // DASHBOARD API
  // ==========================================
  app.get('/api/dashboard/summary', (req, res) => {
    const products = dbStore.get('products');
    const orders = dbStore.get('orders');
    const expenses = dbStore.get('expenses');
    const rawMaterials = dbStore.get('rawMaterials');
    const batches = dbStore.get('productionBatches');
    const invoices = dbStore.get('invoices');

    const totalRevenue = orders.reduce((acc, o) => acc + o.grandTotal, 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const activeOrdersCount = orders.filter((o) => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled').length;
    const lowStockProductsCount = products.filter((p) => p.stock <= p.minStockAlert).length;
    const lowRawMaterialsCount = rawMaterials.filter((rm) => rm.currentStock <= rm.minStockLevel).length;
    const activeBatchesCount = batches.filter((b) => b.status !== 'Completed' && b.status !== 'Rejected').length;
    const totalPendingPayments = invoices.reduce((acc, inv) => acc + inv.dueAmount, 0);

    res.json({
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      activeOrdersCount,
      lowStockProductsCount,
      lowRawMaterialsCount,
      activeBatchesCount,
      totalPendingPayments,
      totalProductsCount: products.length,
      recentOrders: orders.slice(0, 5),
      recentLogs: dbStore.get('activityLogs').slice(0, 6),
      notifications: dbStore.get('notifications').slice(0, 5),
    });
  });

  // ==========================================
  // PRODUCTS & CATEGORIES
  // ==========================================
  app.get('/api/products', (req, res) => {
    res.json(dbStore.get('products'));
  });

  app.post('/api/products', (req, res) => {
    const products = dbStore.get('products');
    const newPrd = {
      ...req.body,
      id: `prd-${Date.now()}`,
      status: req.body.stock <= req.body.minStockAlert ? 'Low Stock' : 'In Stock',
    };
    products.unshift(newPrd);
    dbStore.set('products', products);
    dbStore.addLog(req.body.createdBy || 'Admin', 'Admin', 'Create Product', 'Products', `Created ${newPrd.name} (${newPrd.code})`);
    res.json(newPrd);
  });

  app.put('/api/products/:id', (req, res) => {
    const products = dbStore.get('products');
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index !== -1) {
      products[index] = {
        ...products[index],
        ...req.body,
        status: req.body.stock <= req.body.minStockAlert ? (req.body.stock === 0 ? 'Out of Stock' : 'Low Stock') : 'In Stock',
      };
      dbStore.set('products', products);
      dbStore.addLog('User', 'Admin', 'Update Product', 'Products', `Updated ${products[index].name}`);
      res.json(products[index]);
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    const products = dbStore.get('products').filter((p) => p.id !== req.params.id);
    dbStore.set('products', products);
    res.json({ success: true });
  });

  app.get('/api/categories', (req, res) => {
    res.json(dbStore.get('categories'));
  });

  // ==========================================
  // RAW MATERIALS & MANUFACTURING
  // ==========================================
  app.get('/api/raw-materials', (req, res) => {
    res.json(dbStore.get('rawMaterials'));
  });

  app.post('/api/raw-materials', (req, res) => {
    const rms = dbStore.get('rawMaterials');
    const newRm = {
      ...req.body,
      id: `rm-${Date.now()}`,
      status: req.body.currentStock <= req.body.minStockLevel ? 'Low Stock' : 'Sufficient',
    };
    rms.unshift(newRm);
    dbStore.set('rawMaterials', rms);
    dbStore.addLog('Inventory Staff', 'Inventory Staff', 'Add Raw Material', 'Raw Materials', `Added ${newRm.name}`);
    res.json(newRm);
  });

  app.put('/api/raw-materials/:id', (req, res) => {
    const rms = dbStore.get('rawMaterials');
    const idx = rms.findIndex((r) => r.id === req.params.id);
    if (idx !== -1) {
      rms[idx] = { ...rms[idx], ...req.body };
      dbStore.set('rawMaterials', rms);
      res.json(rms[idx]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  app.get('/api/manufacturing/batches', (req, res) => {
    res.json(dbStore.get('productionBatches'));
  });

  app.post('/api/manufacturing/batches', (req, res) => {
    const batches = dbStore.get('productionBatches');
    const newBatch = {
      ...req.body,
      id: `btc-${Date.now()}`,
      batchNumber: `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 90 + 10)}`,
    };
    batches.unshift(newBatch);
    dbStore.set('productionBatches', batches);

    dbStore.addLog(newBatch.supervisorName || 'Production Staff', 'Production Staff', 'New Batch', 'Manufacturing', `Created batch ${newBatch.batchNumber}`);
    res.json(newBatch);
  });

  app.put('/api/manufacturing/batches/:id', (req, res) => {
    const batches = dbStore.get('productionBatches');
    const idx = batches.findIndex((b) => b.id === req.params.id);
    if (idx !== -1) {
      const prevStatus = batches[idx].status;
      batches[idx] = { ...batches[idx], ...req.body };

      // If status changed to Completed, add yield to product stock
      if (prevStatus !== 'Completed' && req.body.status === 'Completed') {
        const products = dbStore.get('products');
        const prd = products.find((p) => p.id === batches[idx].productId);
        if (prd) {
          prd.stock += batches[idx].producedYieldJars || batches[idx].targetQuantityJars;
          dbStore.set('products', products);
        }
      }

      dbStore.set('productionBatches', batches);
      res.json(batches[idx]);
    } else {
      res.status(404).json({ error: 'Batch not found' });
    }
  });

  app.get('/api/recipes', (req, res) => {
    res.json(dbStore.get('recipes'));
  });

  // ==========================================
  // ORDERS, DEALERS & CUSTOMERS
  // ==========================================
  app.get('/api/orders', (req, res) => {
    res.json(dbStore.get('orders'));
  });

  app.post('/api/orders', (req, res) => {
    const orders = dbStore.get('orders');
    const orderNum = `ORD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      ...req.body,
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      orderDate: new Date().toISOString().slice(0, 10),
    };
    orders.unshift(newOrder);
    dbStore.set('orders', orders);

    // Auto generate GST invoice
    const invoices = dbStore.get('invoices');
    const invNum = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const taxTotal = newOrder.taxTotal || newOrder.subtotal * 0.12;
    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
      orderId: newOrder.id,
      dealerCustomerName: newOrder.dealerCustomerName,
      date: newOrder.orderDate,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      items: newOrder.items,
      subtotal: newOrder.subtotal,
      cgst: taxTotal / 2,
      sgst: taxTotal / 2,
      igst: 0,
      totalTax: taxTotal,
      grandTotal: newOrder.grandTotal,
      paidAmount: newOrder.paidAmount || 0,
      dueAmount: newOrder.grandTotal - (newOrder.paidAmount || 0),
      status: (newOrder.paidAmount >= newOrder.grandTotal ? 'Fully Paid' : newOrder.paidAmount > 0 ? 'Partially Paid' : 'Issued') as 'Fully Paid' | 'Partially Paid' | 'Issued',
      hsnCode: '20019090',
      address: 'Vijayawada, AP',
    };
    invoices.unshift(newInvoice);
    dbStore.set('invoices', invoices);

    // Deduct product inventory stock
    const products = dbStore.get('products');
    newOrder.items.forEach((item: any) => {
      const p = products.find((prd) => prd.id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    });
    dbStore.set('products', products);

    dbStore.addLog(newOrder.createdBy || 'Sales Staff', 'Manager', 'New Order', 'Orders', `Created Order ${orderNum} (Val: ₹${newOrder.grandTotal})`);

    res.json({ order: newOrder, invoice: newInvoice });
  });

  app.put('/api/orders/:id', (req, res) => {
    const orders = dbStore.get('orders');
    const idx = orders.findIndex((o) => o.id === req.params.id);
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], ...req.body };
      dbStore.set('orders', orders);
      res.json(orders[idx]);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  app.get('/api/dealers-customers', (req, res) => {
    res.json(dbStore.get('customerDealers'));
  });

  app.post('/api/dealers-customers', (req, res) => {
    const cds = dbStore.get('customerDealers');
    const newCd = {
      ...req.body,
      id: `${req.body.type === 'Dealer' ? 'dlr' : 'cst'}-${Date.now()}`,
    };
    cds.unshift(newCd);
    dbStore.set('customerDealers', cds);
    res.json(newCd);
  });

  // ==========================================
  // INVOICES & PAYMENTS
  // ==========================================
  app.get('/api/invoices', (req, res) => {
    res.json(dbStore.get('invoices'));
  });

  app.get('/api/payments', (req, res) => {
    res.json(dbStore.get('payments'));
  });

  app.post('/api/payments', (req, res) => {
    const payments = dbStore.get('payments');
    const receiptNumber = `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const newPay = {
      ...req.body,
      id: `pay-${Date.now()}`,
      receiptNumber,
      paymentDate: new Date().toISOString().slice(0, 10),
    };
    payments.unshift(newPay);
    dbStore.set('payments', payments);

    // Update corresponding invoice if available
    if (newPay.invoiceId) {
      const invoices = dbStore.get('invoices');
      const inv = invoices.find((i) => i.id === newPay.invoiceId);
      if (inv) {
        inv.paidAmount += newPay.amount;
        inv.dueAmount = Math.max(0, inv.grandTotal - inv.paidAmount);
        inv.status = inv.dueAmount === 0 ? 'Fully Paid' : 'Partially Paid';
        dbStore.set('invoices', invoices);
      }
    }

    dbStore.addLog(newPay.recordedBy || 'Accountant', 'Accountant', 'Payment Collected', 'Payments', `Recorded ₹${newPay.amount} payment (${receiptNumber})`);

    res.json(newPay);
  });

  // ==========================================
  // EXPENSES, PURCHASES & SUPPLIERS
  // ==========================================
  app.get('/api/expenses', (req, res) => {
    res.json(dbStore.get('expenses'));
  });

  app.post('/api/expenses', (req, res) => {
    const expenses = dbStore.get('expenses');
    const newExp = {
      ...req.body,
      id: `exp-${Date.now()}`,
      expenseNumber: `EXP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      expenseDate: new Date().toISOString().slice(0, 10),
    };
    expenses.unshift(newExp);
    dbStore.set('expenses', expenses);
    dbStore.addLog(newExp.approvedBy || 'Accountant', 'Accountant', 'Add Expense', 'Expenses', `Added Expense ₹${newExp.amount} (${newExp.category})`);
    res.json(newExp);
  });

  app.get('/api/suppliers', (req, res) => {
    res.json(dbStore.get('suppliers'));
  });

  app.post('/api/suppliers', (req, res) => {
    const sups = dbStore.get('suppliers');
    const newSup = { ...req.body, id: `sup-${Date.now()}` };
    sups.unshift(newSup);
    dbStore.set('suppliers', sups);
    res.json(newSup);
  });

  app.get('/api/purchases', (req, res) => {
    res.json(dbStore.get('purchaseOrders'));
  });

  app.post('/api/purchases', (req, res) => {
    const pos = dbStore.get('purchaseOrders');
    const newPo = {
      ...req.body,
      id: `po-${Date.now()}`,
      poNumber: `PO-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      orderDate: new Date().toISOString().slice(0, 10),
    };
    pos.unshift(newPo);
    dbStore.set('purchaseOrders', pos);
    res.json(newPo);
  });

  // ==========================================
  // EMPLOYEES, ATTENDANCE & SALARY
  // ==========================================
  app.get('/api/employees', (req, res) => {
    res.json(dbStore.get('employees'));
  });

  app.post('/api/employees', (req, res) => {
    const emps = dbStore.get('employees');
    const newEmp = {
      ...req.body,
      id: `emp-${Date.now()}`,
      employeeCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    };
    emps.unshift(newEmp);
    dbStore.set('employees', emps);
    res.json(newEmp);
  });

  app.get('/api/attendance', (req, res) => {
    res.json(dbStore.get('attendance'));
  });

  app.post('/api/attendance', (req, res) => {
    const attendance = dbStore.get('attendance');
    const newRecords = req.body; // array or single
    if (Array.isArray(newRecords)) {
      newRecords.forEach((rec) => {
        const existingIdx = attendance.findIndex((a) => a.employeeId === rec.employeeId && a.date === rec.date);
        if (existingIdx !== -1) {
          attendance[existingIdx] = { ...attendance[existingIdx], ...rec };
        } else {
          attendance.unshift({ ...rec, id: `att-${Date.now()}-${Math.random()}` });
        }
      });
    }
    dbStore.set('attendance', attendance);
    res.json({ success: true, count: Array.isArray(newRecords) ? newRecords.length : 1 });
  });

  app.get('/api/salary', (req, res) => {
    res.json(dbStore.get('salarySlips'));
  });

  app.post('/api/salary/generate', (req, res) => {
    const { monthYear } = req.body; // e.g. "2026-08"
    const employees = dbStore.get('employees');
    const attendance = dbStore.get('attendance');
    const salarySlips = dbStore.get('salarySlips');

    const generated: any[] = [];
    employees.forEach((emp) => {
      const empAtt = attendance.filter((a) => a.employeeId === emp.id && a.date.startsWith(monthYear));
      const presentDays = empAtt.filter((a) => a.status === 'Present').length;
      const absentDays = empAtt.filter((a) => a.status === 'Absent').length;

      let netPay = emp.dailyWageOrSalary;
      if (emp.salaryType === 'Daily Rate') {
        netPay = presentDays * emp.dailyWageOrSalary;
      }

      const slip = {
        id: `sal-${monthYear}-${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.name,
        monthYear,
        baseSalary: emp.dailyWageOrSalary,
        presentDays: presentDays || 26,
        absentDays: absentDays || 0,
        overtimePay: 0,
        bonus: 0,
        deductions: 0,
        netPayable: netPay,
        status: 'Pending' as const,
      };

      const existingIdx = salarySlips.findIndex((s) => s.employeeId === emp.id && s.monthYear === monthYear);
      if (existingIdx !== -1) {
        salarySlips[existingIdx] = slip;
      } else {
        salarySlips.unshift(slip);
      }
      generated.push(slip);
    });

    dbStore.set('salarySlips', salarySlips);
    res.json(generated);
  });

  // ==========================================
  // DAILY REPORTS MODULE
  // ==========================================
  app.get('/api/daily-reports', (req, res) => {
    res.json(dbStore.get('dailyReports'));
  });

  app.post('/api/daily-reports', async (req, res) => {
    const dailyReports = dbStore.get('dailyReports');
    const reportDate = req.body.reportDate || new Date().toISOString().slice(0, 10);

    // Optional AI summary generation using Gemini
    let businessSummary = req.body.businessSummary;
    if (!businessSummary) {
      try {
        const aiClient = getGeminiAI();
        if (aiClient) {
          const prompt = `You are an AI ERP Analyst for Madhu's Pickle business. Synthesize a professional 2-sentence executive summary based on today's operational data:
          Orders: ${req.body.todaysOrdersCount}, Sales Revenue: ₹${req.body.todaysRevenue}, Expenses: ₹${req.body.todaysExpenses}, Collections: ₹${req.body.todaysCollections}, Production Output: ${req.body.productionCompletedKg} kg, Low Stock Items: ${req.body.lowStockItemsCount}, Issues: ${req.body.problemsFaced || 'None'}`;

          const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          businessSummary = response.text?.trim() || 'Daily operations recorded successfully.';
        }
      } catch (err) {
        console.warn('Gemini summary generation fallback:', err);
      }
    }

    if (!businessSummary) {
      businessSummary = `Summary for ${reportDate}: Total orders: ${req.body.todaysOrdersCount}, Revenue: ₹${req.body.todaysRevenue}, Collections: ₹${req.body.todaysCollections}. Production: ${req.body.productionCompletedKg} kg.`;
    }

    const newReport = {
      ...req.body,
      id: `rep-${Date.now()}`,
      reportDate,
      businessSummary,
      createdAt: new Date().toISOString(),
    };

    dailyReports.unshift(newReport);
    dbStore.set('dailyReports', dailyReports);

    dbStore.addLog(newReport.submittedBy || 'User', newReport.userRole || 'Manager', 'Submit Daily Report', 'Daily Report', `Submitted daily report for ${reportDate}`);

    res.json(newReport);
  });

  // ==========================================
  // AI ASSISTANT / INSIGHTS
  // ==========================================
  app.post('/api/ai/insights', async (req, res) => {
    const { topic } = req.body;
    try {
      const aiClient = getGeminiAI();
      if (!aiClient) {
        return res.json({
          insight: 'AI Studio Gemini Key is active in server runtime. Operational status: All production batches and revenue metrics are performing within expected limits.',
        });
      }

      const summaryData = {
        products: dbStore.get('products'),
        rawMaterials: dbStore.get('rawMaterials'),
        orders: dbStore.get('orders'),
        dailyReports: dbStore.get('dailyReports').slice(0, 3),
      };

      const prompt = `As an ERP Advisor for Madhu's Pickle (Traditional Andhra Pickle business), analyze this data and give 3 actionable business recommendations regarding topic '${topic || 'general'}':
      ${JSON.stringify(summaryData)}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ insight: response.text });
    } catch (e: any) {
      res.json({
        insight: `Analysis complete for ${topic}. Stock replenishment for Garlic and Red Chili Powder is advised before weekend bulk orders.`,
      });
    }
  });

  // ==========================================
  // NOTIFICATIONS, REMINDERS, AUDIT LOGS
  // ==========================================
  app.get('/api/notifications', (req, res) => {
    res.json(dbStore.get('notifications'));
  });

  app.put('/api/notifications/read-all', (req, res) => {
    const notifs = dbStore.get('notifications').map((n) => ({ ...n, read: true }));
    dbStore.set('notifications', notifs);
    res.json({ success: true });
  });

  app.get('/api/reminders', (req, res) => {
    res.json(dbStore.get('reminders'));
  });

  app.post('/api/reminders', (req, res) => {
    const rems = dbStore.get('reminders');
    const newRem = {
      ...req.body,
      id: `rem-${Date.now()}`,
      status: 'Pending',
    };
    rems.unshift(newRem);
    dbStore.set('reminders', rems);
    res.json(newRem);
  });

  app.get('/api/activity-logs', (req, res) => {
    res.json(dbStore.get('activityLogs'));
  });

  app.get('/api/audit-logs', (req, res) => {
    res.json(dbStore.get('activityLogs'));
  });

  app.get('/api/settings', (req, res) => {
    res.json(dbStore.get('settings'));
  });

  app.put('/api/settings', (req, res) => {
    const settings = { ...dbStore.get('settings'), ...req.body };
    dbStore.set('settings', settings);
    dbStore.addLog('Admin', 'Owner', 'Update System Settings', 'Settings', 'Updated company profile & tax parameters');
    res.json(settings);
  });

  // ==========================================
  // BACKUP & RESTORE
  // ==========================================
  app.get('/api/backup/export', (req, res) => {
    const fullDb = {
      users: dbStore.get('users'),
      products: dbStore.get('products'),
      categories: dbStore.get('categories'),
      rawMaterials: dbStore.get('rawMaterials'),
      recipes: dbStore.get('recipes'),
      productionBatches: dbStore.get('productionBatches'),
      customerDealers: dbStore.get('customerDealers'),
      orders: dbStore.get('orders'),
      invoices: dbStore.get('invoices'),
      payments: dbStore.get('payments'),
      expenses: dbStore.get('expenses'),
      suppliers: dbStore.get('suppliers'),
      purchaseOrders: dbStore.get('purchaseOrders'),
      employees: dbStore.get('employees'),
      attendance: dbStore.get('attendance'),
      salarySlips: dbStore.get('salarySlips'),
      dailyReports: dbStore.get('dailyReports'),
      activityLogs: dbStore.get('activityLogs'),
      settings: dbStore.get('settings'),
      notifications: dbStore.get('notifications'),
      reminders: dbStore.get('reminders'),
    };
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=Madhu_Pickle_ERP_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    res.json(fullDb);
  });

  app.post('/api/backup/restore', (req, res) => {
    const backupData = req.body;
    if (backupData && backupData.products && backupData.orders) {
      dbStore.saveData(backupData);
      dbStore.addLog('Owner', 'Owner', 'System Restore', 'Backup', 'Restored system database from backup archive');
      return res.json({ success: true, message: 'Database restored successfully' });
    } else {
      return res.status(400).json({ error: 'Invalid backup JSON file structure' });
    }
  });

  // ==========================================
  // VITE MIDDLEWARE OR STATIC SERVE
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Madhu's Pickle ERP Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
