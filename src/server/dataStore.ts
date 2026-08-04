import fs from 'fs';
import path from 'path';
import {
  User,
  Product,
  Category,
  RawMaterial,
  Recipe,
  ProductionBatch,
  CustomerDealer,
  Order,
  Invoice,
  Payment,
  Expense,
  Supplier,
  PurchaseOrder,
  Employee,
  AttendanceRecord,
  SalarySlip,
  DailyReport,
  ActivityLog,
  SystemSettings,
  NotificationItem,
  ReminderItem,
} from '../types/index.js';

interface DatabaseSchema {
  users: User[];
  products: Product[];
  categories: Category[];
  rawMaterials: RawMaterial[];
  recipes: Recipe[];
  productionBatches: ProductionBatch[];
  customerDealers: CustomerDealer[];
  orders: Order[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  salarySlips: SalarySlip[];
  dailyReports: DailyReport[];
  activityLogs: ActivityLog[];
  settings: SystemSettings;
  notifications: NotificationItem[];
  reminders: ReminderItem[];
}

const DATA_FILE = path.join(process.cwd(), 'data_store.json');

const INITIAL_DATA: DatabaseSchema = {
  users: [
    {
      id: 'usr-1',
      name: 'Preet Nema',
      email: 'owner@madhupickle.local',
      password: 'Owner@123456',
      role: 'Owner',
      status: 'Active',
      phone: '+91 98765 43210',
      lastLogin: new Date().toISOString(),
    },
    {
      id: 'usr-2',
      name: 'Rajesh Sharma',
      email: 'admin@madhuspickle.com',
      password: 'admin123',
      role: 'Admin',
      status: 'Active',
      phone: '+91 98765 43211',
      lastLogin: new Date().toISOString(),
    },
    {
      id: 'usr-3',
      name: 'Suresh Kumar',
      email: 'manager@madhuspickle.com',
      password: 'manager123',
      role: 'Manager',
      status: 'Active',
      phone: '+91 98765 43212',
      lastLogin: new Date().toISOString(),
    },
    {
      id: 'usr-4',
      name: 'Priya Verma',
      email: 'accountant@madhuspickle.com',
      password: 'accountant123',
      role: 'Accountant',
      status: 'Active',
      phone: '+91 98765 43213',
      lastLogin: new Date().toISOString(),
    },
    {
      id: 'usr-5',
      name: 'Ramesh Babu',
      email: 'inventory@madhuspickle.com',
      password: 'inventory123',
      role: 'Inventory Staff',
      status: 'Active',
      phone: '+91 98765 43214',
      lastLogin: new Date().toISOString(),
    },
    {
      id: 'usr-6',
      name: 'Koteswara Rao',
      email: 'production@madhuspickle.com',
      password: 'production123',
      role: 'Production Staff',
      status: 'Active',
      phone: '+91 98765 43215',
      lastLogin: new Date().toISOString(),
    },
  ],

  categories: [
    {
      id: 'cat-1',
      name: 'Vegetarian Pickles',
      code: 'VEG-PCK',
      description: 'Traditional home-cured spicy veg pickles',
      productCount: 5,
    },
    {
      id: 'cat-2',
      name: 'Non-Veg Pickles',
      code: 'NONVEG-PCK',
      description: 'Spicy chicken, mutton and fish pickles made with mustard oil',
      productCount: 2,
    },
    {
      id: 'cat-3',
      name: 'Powders & Podi',
      code: 'POWDER',
      description: 'Handmade roasted lentil powders and gunpowders',
      productCount: 2,
    },
    {
      id: 'cat-4',
      name: 'Chutneys & Pastes',
      code: 'PASTE',
      description: 'Fresh red chili, ginger, and garlic thick cooking pastes',
      productCount: 2,
    },
  ],

  products: [
    {
      id: 'prd-1',
      name: 'Andhra Special Avakaya Mango Pickle',
      code: 'MP-AVK-500',
      category: 'Vegetarian Pickles',
      jarSize: '500g',
      mrp: 260,
      wholesalePrice: 200,
      taxRate: 12,
      spiceLevel: 'Extra Spicy',
      stock: 240,
      minStockAlert: 50,
      shelfLifeDays: 365,
      ingredients: ['Raw Mango Cubes', 'Guntur Red Chili', 'Mustard Powder', 'Mustard Oil', 'Iodized Salt', 'Fenugreek'],
      description: 'Authentic raw mango pickle marinated in mustard spice mix and pure mustard oil.',
      isVeg: true,
      status: 'In Stock',
    },
    {
      id: 'prd-2',
      name: 'Andhra Special Avakaya Mango Pickle',
      code: 'MP-AVK-1000',
      category: 'Vegetarian Pickles',
      jarSize: '1kg',
      mrp: 480,
      wholesalePrice: 380,
      taxRate: 12,
      spiceLevel: 'Extra Spicy',
      stock: 110,
      minStockAlert: 30,
      shelfLifeDays: 365,
      ingredients: ['Raw Mango Cubes', 'Guntur Red Chili', 'Mustard Powder', 'Mustard Oil', 'Iodized Salt'],
      description: 'Family size 1kg Jar of traditional Avakaya.',
      isVeg: true,
      status: 'In Stock',
    },
    {
      id: 'prd-3',
      name: 'Homestyle Garlic (Vellulli) Pickle',
      code: 'MP-GRL-500',
      category: 'Vegetarian Pickles',
      jarSize: '500g',
      mrp: 280,
      wholesalePrice: 220,
      taxRate: 12,
      spiceLevel: 'Hot',
      stock: 18,
      minStockAlert: 40,
      shelfLifeDays: 270,
      ingredients: ['Fresh Garlic Cloves', 'Red Chili Powder', 'Gingelly Oil', 'Tamarind', 'Salt', 'Spices'],
      description: 'Rich garlic cloves tempered with mustard and tamarind extract.',
      isVeg: true,
      status: 'Low Stock',
    },
    {
      id: 'prd-4',
      name: 'Authentic Andhra Spicy Chicken Pickle',
      code: 'MP-CHK-500',
      category: 'Non-Veg Pickles',
      jarSize: '500g',
      mrp: 450,
      wholesalePrice: 360,
      taxRate: 12,
      spiceLevel: 'Extra Spicy',
      stock: 85,
      minStockAlert: 25,
      shelfLifeDays: 180,
      ingredients: ['Boneless Chicken Breasts', 'Guntur Chili', 'Ginger Garlic Paste', 'Garam Masala', 'Mustard Oil'],
      description: 'Deep-fried boneless chicken chunks coated in aromatic Andhra spice blend.',
      isVeg: false,
      status: 'In Stock',
    },
    {
      id: 'prd-5',
      name: 'Andhra Gongura Leaves Pickle',
      code: 'MP-GNG-500',
      category: 'Vegetarian Pickles',
      jarSize: '500g',
      mrp: 240,
      wholesalePrice: 185,
      taxRate: 12,
      spiceLevel: 'Medium',
      stock: 130,
      minStockAlert: 35,
      shelfLifeDays: 300,
      ingredients: ['Fresh Sorrel Gongura Leaves', 'Garlic', 'Green Chili', 'Gingelly Oil', 'Salt'],
      description: 'Tangy sour sorrel leaves cooked with roasted spices and chili.',
      isVeg: true,
      status: 'In Stock',
    },
    {
      id: 'prd-6',
      name: 'Traditional Pandu Mirchi (Red Chili) Paste',
      code: 'MP-PMR-500',
      category: 'Chutneys & Pastes',
      jarSize: '500g',
      mrp: 220,
      wholesalePrice: 170,
      taxRate: 12,
      spiceLevel: 'Hot',
      stock: 95,
      minStockAlert: 20,
      shelfLifeDays: 240,
      ingredients: ['Fresh Ripe Red Chili', 'Tamarind', 'Garlic', 'Salt', 'Gingelly Oil'],
      description: 'Thick spicy red chili relish perfect with hot ghee rice and idlis.',
      isVeg: true,
      status: 'In Stock',
    },
  ],

  rawMaterials: [
    {
      id: 'rm-1',
      name: 'Raw Kairi Mangoes (Cut Cubes)',
      code: 'RM-MGO',
      category: 'Fresh Vegetables & Meat',
      unit: 'kg',
      currentStock: 350,
      minStockLevel: 100,
      unitCost: 65,
      supplierId: 'sup-1',
      supplierName: 'Vijayawada Fresh Produce Co.',
      lastRestocked: '2026-07-28',
      status: 'Sufficient',
    },
    {
      id: 'rm-2',
      name: 'Guntur Spicy Red Chili Powder',
      code: 'RM-CHL',
      category: 'Spices & Seeds',
      unit: 'kg',
      currentStock: 22,
      minStockLevel: 50,
      unitCost: 280,
      supplierId: 'sup-2',
      supplierName: 'Spices India Traders',
      lastRestocked: '2026-07-15',
      status: 'Low Stock',
    },
    {
      id: 'rm-3',
      name: 'Cold Pressed Mustard Oil',
      code: 'RM-OIL',
      category: 'Oils & Liquids',
      unit: 'Liters',
      currentStock: 180,
      minStockLevel: 60,
      unitCost: 165,
      supplierId: 'sup-3',
      supplierName: 'Surya Oil Mills',
      lastRestocked: '2026-07-20',
      status: 'Sufficient',
    },
    {
      id: 'rm-4',
      name: 'Fresh Farm Garlic Cloves',
      code: 'RM-GRL',
      category: 'Fresh Vegetables & Meat',
      unit: 'kg',
      currentStock: 12,
      minStockLevel: 30,
      unitCost: 140,
      supplierId: 'sup-1',
      supplierName: 'Vijayawada Fresh Produce Co.',
      lastRestocked: '2026-07-10',
      status: 'Critical',
    },
    {
      id: 'rm-5',
      name: 'Food Grade Glass Jars (500g)',
      code: 'RM-JAR-500',
      category: 'Packaging & Containers',
      unit: 'Units',
      currentStock: 1400,
      minStockLevel: 500,
      unitCost: 14,
      supplierId: 'sup-4',
      supplierName: 'Deccan Glass Packaging Ltd',
      lastRestocked: '2026-07-25',
      status: 'Sufficient',
    },
  ],

  recipes: [
    {
      id: 'rcp-1',
      productId: 'prd-1',
      productName: 'Andhra Special Avakaya Mango Pickle (100kg Standard Batch)',
      standardBatchSizeKg: 100,
      items: [
        { rawMaterialId: 'rm-1', rawMaterialName: 'Raw Kairi Mangoes', quantityRequired: 65, unit: 'kg' },
        { rawMaterialId: 'rm-2', rawMaterialName: 'Guntur Chili Powder', quantityRequired: 12, unit: 'kg' },
        { rawMaterialId: 'rm-3', rawMaterialName: 'Mustard Oil', quantityRequired: 15, unit: 'Liters' },
      ],
      preparationInstructions: 'Mix mango cubes with salt and mustard powder. Allow 24 hours sweating before adding oil.',
      estimatedCuringDays: 7,
    },
  ],

  productionBatches: [
    {
      id: 'btc-101',
      batchNumber: 'BATCH-2026-0801',
      productId: 'prd-1',
      productName: 'Andhra Special Avakaya Mango Pickle',
      targetQuantityJars: 200,
      jarSize: '500g',
      status: 'Curing / Fermenting',
      startDate: '2026-08-01',
      expectedCompletionDate: '2026-08-07',
      supervisorName: 'Koteswara Rao',
      producedYieldJars: 200,
      qualityCheckStatus: 'Pending',
      notes: 'Batch in curing drums. Moisture levels optimal.',
    },
    {
      id: 'btc-100',
      batchNumber: 'BATCH-2026-0725',
      productId: 'prd-4',
      productName: 'Andhra Spicy Chicken Pickle',
      targetQuantityJars: 150,
      jarSize: '500g',
      status: 'Completed',
      startDate: '2026-07-25',
      expectedCompletionDate: '2026-07-27',
      actualCompletionDate: '2026-07-27',
      supervisorName: 'Koteswara Rao',
      producedYieldJars: 148,
      qualityCheckStatus: 'Passed',
      notes: 'Hygiene & spice inspection verified.',
    },
  ],

  customerDealers: [
    {
      id: 'dlr-1',
      type: 'Dealer',
      name: 'Sri Krishna Foods & Supermarket',
      businessName: 'Sri Krishna Retail Pvt Ltd',
      phone: '+91 91234 56789',
      email: 'orders@srikrishanafoods.com',
      gstin: '37AABCS1429B1Z8',
      address: 'Main Road, Benz Circle',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      creditLimit: 100000,
      currentBalance: 34500,
      status: 'Active',
      contactPerson: 'Venkat Rao',
    },
    {
      id: 'dlr-2',
      type: 'Dealer',
      name: 'Heritage South Mart',
      businessName: 'Heritage Retail Chain',
      phone: '+91 98888 12345',
      email: 'purchase@heritagesouth.com',
      gstin: '36AABCH9981K1Z2',
      address: 'Madhapur Metro Station Road',
      city: 'Hyderabad',
      state: 'Telangana',
      creditLimit: 200000,
      currentBalance: 82000,
      status: 'Active',
      contactPerson: 'Sunil Reddy',
    },
    {
      id: 'cst-1',
      type: 'Customer',
      name: 'Ramesh Naidu (Bulk Direct)',
      phone: '+91 94400 33221',
      email: 'ramesh.naidu@gmail.com',
      address: 'Door 12-4-5, VIP Road',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      creditLimit: 0,
      currentBalance: 0,
      status: 'Active',
    },
  ],

  orders: [
    {
      id: 'ord-501',
      orderNumber: 'ORD-2026-00501',
      dealerCustomerId: 'dlr-1',
      dealerCustomerName: 'Sri Krishna Foods & Supermarket',
      dealerCustomerType: 'Dealer',
      orderDate: '2026-08-03',
      deliveryDate: '2026-08-04',
      items: [
        {
          id: 'itm-1',
          productId: 'prd-1',
          productName: 'Andhra Special Avakaya Mango Pickle (500g)',
          jarSize: '500g',
          unitPrice: 200,
          quantity: 50,
          taxAmount: 1200,
          totalPrice: 11200,
        },
        {
          id: 'itm-2',
          productId: 'prd-4',
          productName: 'Andhra Spicy Chicken Pickle (500g)',
          jarSize: '500g',
          unitPrice: 360,
          quantity: 20,
          taxAmount: 864,
          totalPrice: 8064,
        },
      ],
      subtotal: 17200,
      taxTotal: 2064,
      discount: 500,
      grandTotal: 18764,
      paidAmount: 10000,
      paymentStatus: 'Partial',
      orderStatus: 'Confirmed',
      paymentMode: 'UPI / QR',
      notes: 'Express courier requested by Vijayawada store manager.',
      createdBy: 'Suresh Kumar',
    },
    {
      id: 'ord-500',
      orderNumber: 'ORD-2026-00500',
      dealerCustomerId: 'dlr-2',
      dealerCustomerName: 'Heritage South Mart',
      dealerCustomerType: 'Dealer',
      orderDate: '2026-08-02',
      deliveryDate: '2026-08-03',
      items: [
        {
          id: 'itm-3',
          productId: 'prd-2',
          productName: 'Andhra Special Avakaya Mango Pickle (1kg)',
          jarSize: '1kg',
          unitPrice: 380,
          quantity: 30,
          taxAmount: 1368,
          totalPrice: 12768,
        },
      ],
      subtotal: 11400,
      taxTotal: 1368,
      discount: 0,
      grandTotal: 12768,
      paidAmount: 12768,
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      paymentMode: 'Bank Transfer',
      notes: 'Full payment received online.',
      createdBy: 'Madhu Sudhan',
    },
  ],

  invoices: [
    {
      id: 'inv-1001',
      invoiceNumber: 'INV-2026-1001',
      orderId: 'ord-501',
      dealerCustomerName: 'Sri Krishna Foods & Supermarket',
      gstin: '37AABCS1429B1Z8',
      address: 'Main Road, Benz Circle, Vijayawada, AP',
      date: '2026-08-03',
      dueDate: '2026-08-17',
      items: [
        {
          id: 'itm-1',
          productId: 'prd-1',
          productName: 'Andhra Special Avakaya Mango Pickle (500g)',
          jarSize: '500g',
          unitPrice: 200,
          quantity: 50,
          taxAmount: 1200,
          totalPrice: 11200,
        },
      ],
      subtotal: 17200,
      cgst: 1032,
      sgst: 1032,
      igst: 0,
      totalTax: 2064,
      grandTotal: 18764,
      paidAmount: 10000,
      dueAmount: 8764,
      status: 'Partially Paid',
      hsnCode: '20019090',
    },
  ],

  payments: [
    {
      id: 'pay-201',
      receiptNumber: 'RCP-2026-00201',
      invoiceId: 'inv-1001',
      orderId: 'ord-501',
      dealerCustomerId: 'dlr-1',
      dealerCustomerName: 'Sri Krishna Foods & Supermarket',
      amount: 10000,
      paymentDate: '2026-08-03',
      paymentMode: 'UPI',
      referenceNumber: 'UPI/3201992812/HDFC',
      notes: 'Advance 50% payment for Order 501',
      recordedBy: 'Priya Verma',
    },
  ],

  expenses: [
    {
      id: 'exp-301',
      expenseNumber: 'EXP-2026-00301',
      category: 'Raw Material Purchase',
      amount: 14500,
      vendorName: 'Spices India Traders',
      expenseDate: '2026-08-02',
      paymentMode: 'Bank Transfer',
      approvedBy: 'Madhu Sudhan',
      notes: 'Guntur Chili powder batch purchase invoice #771',
    },
    {
      id: 'exp-302',
      expenseNumber: 'EXP-2026-00302',
      category: 'Freight & Transport',
      amount: 3200,
      vendorName: 'VRL Logistics',
      expenseDate: '2026-08-03',
      paymentMode: 'Cash',
      approvedBy: 'Suresh Kumar',
      notes: 'Delivery of 50 boxes to Hyderabad branch',
    },
  ],

  suppliers: [
    {
      id: 'sup-1',
      name: 'Vijayawada Fresh Produce Co.',
      contactPerson: 'Anand Varma',
      phone: '+91 98480 11223',
      email: 'anand@vjwfresh.com',
      gstin: '37AAACV9912L1Z9',
      address: 'Fruit Market Yard',
      categorySupplied: 'Raw Mangoes & Fresh Garlic',
      rating: 4.8,
      pendingBalance: 14500,
    },
    {
      id: 'sup-2',
      name: 'Spices India Traders',
      contactPerson: 'Subba Rao',
      phone: '+91 94401 55443',
      email: 'sales@spicesindiatraders.com',
      gstin: '37AABCS3311E1Z4',
      address: 'Chili Market, Guntur',
      categorySupplied: 'Guntur Red Chili Powder & Spices',
      rating: 4.9,
      pendingBalance: 0,
    },
    {
      id: 'sup-3',
      name: 'Surya Oil Mills',
      contactPerson: 'Gopal Krishna',
      phone: '+91 99899 77665',
      email: 'orders@suryaoilmills.com',
      gstin: '37AAACS8877K1Z1',
      address: 'Industrial Estate, Tenali',
      categorySupplied: 'Mustard & Gingelly Oils',
      rating: 4.7,
      pendingBalance: 8200,
    },
    {
      id: 'sup-4',
      name: 'Deccan Glass Packaging Ltd',
      contactPerson: 'Meera Deshmukh',
      phone: '+91 90000 44332',
      email: 'meera@deccanglass.com',
      address: 'Autonagar, Vijayawada',
      categorySupplied: 'Glass Jars & Lids',
      rating: 4.6,
      pendingBalance: 0,
    },
  ],

  purchaseOrders: [
    {
      id: 'po-401',
      poNumber: 'PO-2026-00401',
      supplierId: 'sup-2',
      supplierName: 'Spices India Traders',
      orderDate: '2026-08-01',
      expectedDelivery: '2026-08-05',
      items: [
        {
          rawMaterialId: 'rm-2',
          rawMaterialName: 'Guntur Spicy Red Chili Powder',
          quantity: 100,
          unit: 'kg',
          unitPrice: 280,
          total: 28000,
        },
      ],
      totalAmount: 28000,
      status: 'Sent',
    },
  ],

  employees: [
    {
      id: 'emp-1',
      employeeCode: 'EMP-001',
      name: 'Koteswara Rao',
      role: 'Production Supervisor',
      phone: '+91 98111 22334',
      email: 'koteswara@madhuspickle.com',
      joiningDate: '2023-01-15',
      dailyWageOrSalary: 35000,
      salaryType: 'Monthly',
      bankAccount: '123400987654',
      ifscCode: 'SBIN0001234',
      status: 'Active',
    },
    {
      id: 'emp-2',
      employeeCode: 'EMP-002',
      name: 'Latha Devi',
      role: 'Pickle Chef',
      phone: '+91 98222 33445',
      email: 'latha@madhuspickle.com',
      joiningDate: '2023-03-01',
      dailyWageOrSalary: 28000,
      salaryType: 'Monthly',
      bankAccount: '987600123456',
      ifscCode: 'HDFC0005678',
      status: 'Active',
    },
    {
      id: 'emp-3',
      employeeCode: 'EMP-003',
      name: 'Venkatesh B',
      role: 'Packing Specialist',
      phone: '+91 98333 44556',
      email: 'venkatesh@madhuspickle.com',
      joiningDate: '2023-06-10',
      dailyWageOrSalary: 800,
      salaryType: 'Daily Rate',
      bankAccount: '554400112233',
      ifscCode: 'ICIC0009988',
      status: 'Active',
    },
  ],

  attendance: [
    {
      id: 'att-1',
      employeeId: 'emp-1',
      employeeName: 'Koteswara Rao',
      date: '2026-08-03',
      status: 'Present',
      inTime: '08:30 AM',
      outTime: '06:00 PM',
      overtimeHours: 1,
    },
    {
      id: 'att-2',
      employeeId: 'emp-2',
      employeeName: 'Latha Devi',
      date: '2026-08-03',
      status: 'Present',
      inTime: '08:45 AM',
      outTime: '05:30 PM',
      overtimeHours: 0,
    },
    {
      id: 'att-3',
      employeeId: 'emp-3',
      employeeName: 'Venkatesh B',
      date: '2026-08-03',
      status: 'Present',
      inTime: '09:00 AM',
      outTime: '06:00 PM',
      overtimeHours: 0,
    },
  ],

  salarySlips: [
    {
      id: 'sal-2026-07-1',
      employeeId: 'emp-1',
      employeeName: 'Koteswara Rao',
      monthYear: '2026-07',
      baseSalary: 35000,
      presentDays: 26,
      absentDays: 0,
      overtimePay: 2000,
      bonus: 1000,
      deductions: 500,
      netPayable: 37500,
      status: 'Paid',
      paymentDate: '2026-08-01',
    },
  ],

  dailyReports: [
    {
      id: 'rep-2026-08-03',
      reportDate: '2026-08-03',
      submittedBy: 'Suresh Kumar',
      userRole: 'Manager',
      todaysOrdersCount: 2,
      todaysRevenue: 31532,
      todaysExpenses: 3200,
      todaysCollections: 10000,
      pendingPaymentsCount: 3,
      duePaymentsTotal: 116500,
      deliveriesCompleted: 1,
      productionCompletedKg: 100,
      stockAddedJars: 200,
      stockRemovedJars: 70,
      lowStockItemsCount: 2,
      problemsFaced: 'Fresh Garlic raw material stock reached critical level due to rain delay in Guntur transport.',
      solutionsApplied: 'Contacted Vijayawada Produce vendor to dispatch emergency 50kg batch by evening bus courier.',
      importantNotes: 'Sri Krishna Foods placed bulk order. Received 50% UPI advance.',
      tomorrowsPlan: 'Complete packaging of Avakaya Batch #101. Inspect curing drums for Lemon pickle.',
      attachments: ['https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=400&q=80'],
      businessSummary: 'Solid revenue day with Rs. 31,532 sales booked and Rs. 10,000 collection. Raw material garlic requires immediate reorder.',
      createdAt: new Date().toISOString(),
    },
  ],

  activityLogs: [
    {
      id: 'log-1',
      timestamp: '2026-08-03T09:15:00Z',
      userName: 'Suresh Kumar',
      userRole: 'Manager',
      action: 'Create Order',
      module: 'Orders',
      details: 'Created Order ORD-2026-00501 for Sri Krishna Foods (Val: Rs. 18,764)',
      ipAddress: '192.168.1.102',
    },
    {
      id: 'log-2',
      timestamp: '2026-08-03T10:30:00Z',
      userName: 'Priya Verma',
      userRole: 'Accountant',
      action: 'Record Payment',
      module: 'Payments',
      details: 'Recorded UPI Payment Rs. 10,000 for Invoice INV-2026-1001',
      ipAddress: '192.168.1.105',
    },
    {
      id: 'log-3',
      timestamp: '2026-08-03T11:45:00Z',
      userName: 'Koteswara Rao',
      userRole: 'Production Staff',
      action: 'Update Batch Status',
      module: 'Manufacturing',
      details: 'Updated Batch-101 status to Curing / Fermenting (200 Jars target)',
      ipAddress: '192.168.1.110',
    },
  ],

  settings: {
    companyName: "Madhu's Pickle ERP",
    tagline: 'Authentic Traditional Andhra & South Indian Pickles',
    fssaiLicenseNo: '10121001000456',
    gstin: '37AABCM9988P1Z5',
    phone: '+91 98765 43210',
    email: 'info@madhuspickle.com',
    address: 'Plot 42, Autonagar Industrial Area, Vijayawada, Andhra Pradesh - 520007',
    bankName: 'State Bank of India',
    accountNumber: '38190012345678',
    ifscCode: 'SBIN0004321',
    upiId: 'madhuspickle@sbi',
    invoicePrefix: 'INV-2026-',
    defaultTaxRate: 12,
    currencySymbol: '₹',
    autoBackup: true,
    theme: 'light',
  },

  notifications: [
    {
      id: 'notif-1',
      title: 'Low Stock Alert: Raw Garlic',
      message: 'Fresh Garlic stock is down to 12 kg (Min threshold: 30 kg). Restock required.',
      type: 'warning',
      timestamp: '2026-08-03T08:00:00Z',
      read: false,
      linkModule: 'Raw Materials',
    },
    {
      id: 'notif-2',
      title: 'New Order Received',
      message: 'Order #ORD-2026-00501 received from Sri Krishna Foods.',
      type: 'info',
      timestamp: '2026-08-03T09:15:00Z',
      read: false,
      linkModule: 'Orders',
    },
  ],

  reminders: [
    {
      id: 'rem-1',
      title: 'Avakaya Batch #101 Curing Check',
      dueDate: '2026-08-07',
      category: 'Batch Curing',
      status: 'Pending',
      assignedToRole: 'Production Staff',
    },
    {
      id: 'rem-2',
      title: 'Pending Balance Follow-up with Sri Krishna Foods',
      dueDate: '2026-08-10',
      category: 'Payment Due',
      status: 'Pending',
      assignedToRole: 'Accountant',
    },
    {
      id: 'rem-3',
      title: 'Monthly GST Tax Filing Return',
      dueDate: '2026-08-20',
      category: 'GST Filing',
      status: 'Pending',
      assignedToRole: 'Accountant',
    },
  ],
};

class DataStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    let parsed: DatabaseSchema | null = null;
    try {
      if (fs.existsSync(DATA_FILE)) {
        const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
        parsed = JSON.parse(fileContent);
      }
    } catch (e) {
      console.warn('Could not read store file, re-initializing with seed data:', e);
    }
    if (!parsed) {
      parsed = INITIAL_DATA;
    }

    // Ensure Owner account credentials requirement
    if (parsed && Array.isArray(parsed.users)) {
      let ownerUser = parsed.users.find((u) => u.role === 'Owner' || u.email === 'owner@madhupickle.local' || u.email === 'owner@madhuspickle.com');
      if (ownerUser) {
        ownerUser.name = 'Preet Nema';
        ownerUser.email = 'owner@madhupickle.local';
        ownerUser.password = 'Owner@123456';
        ownerUser.role = 'Owner';
        ownerUser.status = 'Active';
      } else {
        parsed.users.unshift({
          id: `usr-${Date.now()}`,
          name: 'Preet Nema',
          email: 'owner@madhupickle.local',
          password: 'Owner@123456',
          role: 'Owner',
          status: 'Active',
          phone: '+91 98765 43210',
          lastLogin: new Date().toISOString(),
        });
      }
    }

    this.saveData(parsed);
    return parsed;
  }

  public saveData(dataToSave?: DatabaseSchema) {
    if (dataToSave) {
      this.data = dataToSave;
    }
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving data store to file:', e);
    }
  }

  public get<K extends keyof DatabaseSchema>(key: K): DatabaseSchema[K] {
    return this.data[key];
  }

  public set<K extends keyof DatabaseSchema>(key: K, val: DatabaseSchema[K]) {
    this.data[key] = val;
    this.saveData();
  }

  public addLog(userName: string, userRole: any, action: string, moduleName: string, details: string) {
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userName,
      userRole,
      action,
      module: moduleName,
      details,
      ipAddress: '127.0.0.1',
    };
    this.data.activityLogs.unshift(log);
    // Keep max 200 logs
    if (this.data.activityLogs.length > 200) {
      this.data.activityLogs = this.data.activityLogs.slice(0, 200);
    }
    this.saveData();
  }
}

export const dbStore = new DataStore();
