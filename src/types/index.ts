export type Role = 'Owner' | 'Admin' | 'Manager' | 'Accountant' | 'Inventory Staff' | 'Production Staff';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  avatar?: string;
  phone?: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface Product {
  id: string;
  name: string;
  code: string; // SKU
  category: string;
  jarSize: '250g' | '500g' | '1kg' | '5kg Bulk' | 'Pack of 3';
  mrp: number;
  wholesalePrice: number;
  taxRate: number; // e.g. 12% GST
  spiceLevel: 'Mild' | 'Medium' | 'Hot' | 'Extra Spicy';
  stock: number;
  minStockAlert: number;
  shelfLifeDays: number;
  ingredients: string[];
  description: string;
  image?: string;
  isVeg: boolean;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface Category {
  id: string;
  name: string;
  code: string;
  description: string;
  productCount: number;
}

export interface RawMaterial {
  id: string;
  name: string;
  code: string;
  category: 'Spices & Seeds' | 'Oils & Liquids' | 'Fresh Vegetables & Meat' | 'Packaging & Containers' | 'Preservatives & Additives';
  unit: 'kg' | 'Liters' | 'Units' | 'Grams' | 'Boxes';
  currentStock: number;
  minStockLevel: number;
  unitCost: number;
  supplierId: string;
  supplierName: string;
  lastRestocked: string;
  status: 'Sufficient' | 'Low Stock' | 'Critical';
}

export interface RecipeItem {
  rawMaterialId: string;
  rawMaterialName: string;
  quantityRequired: number; // per standard batch size
  unit: string;
}

export interface Recipe {
  id: string;
  productId: string;
  productName: string;
  standardBatchSizeKg: number;
  items: RecipeItem[];
  preparationInstructions: string;
  estimatedCuringDays: number;
}

export interface ProductionBatch {
  id: string;
  batchNumber: string;
  productId: string;
  productName: string;
  targetQuantityJars: number;
  jarSize: string;
  status: 'Scheduled' | 'Raw Material Prepped' | 'Mixing & Cooking' | 'Curing / Fermenting' | 'Packaging' | 'Completed' | 'Rejected';
  startDate: string;
  expectedCompletionDate: string;
  actualCompletionDate?: string;
  supervisorName: string;
  producedYieldJars: number;
  qualityCheckStatus: 'Pending' | 'Passed' | 'Failed';
  notes?: string;
}

export interface CustomerDealer {
  id: string;
  type: 'Dealer' | 'Customer';
  name: string;
  businessName?: string;
  phone: string;
  email: string;
  gstin?: string;
  address: string;
  city: string;
  state: string;
  creditLimit: number;
  currentBalance: number;
  status: 'Active' | 'Blocked' | 'Overdue';
  contactPerson?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  jarSize: string;
  unitPrice: number;
  quantity: number;
  taxAmount: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  dealerCustomerId: string;
  dealerCustomerName: string;
  dealerCustomerType: 'Dealer' | 'Customer';
  orderDate: string;
  deliveryDate?: string;
  items: OrderItem[];
  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;
  paidAmount: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid' | 'Overdue';
  orderStatus: 'Draft' | 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';
  paymentMode?: 'Cash' | 'UPI / QR' | 'Bank Transfer' | 'Cheque' | 'Credit Term';
  notes?: string;
  createdBy: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  dealerCustomerName: string;
  gstin?: string;
  address: string;
  date: string;
  dueDate: string;
  items: OrderItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  status: 'Issued' | 'Partially Paid' | 'Fully Paid' | 'Overdue' | 'Cancelled';
  hsnCode: string;
}

export interface Payment {
  id: string;
  receiptNumber: string;
  invoiceId?: string;
  orderId?: string;
  dealerCustomerId: string;
  dealerCustomerName: string;
  amount: number;
  paymentDate: string;
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';
  referenceNumber?: string;
  notes?: string;
  recordedBy: string;
}

export interface Expense {
  id: string;
  expenseNumber: string;
  category: 'Raw Material Purchase' | 'Freight & Transport' | 'Fuel & Utility' | 'Salaries & Wages' | 'Packaging Supplies' | 'Machinery & Maintenance' | 'Marketing & Promo' | 'Office & Admin' | 'Miscellaneous';
  amount: number;
  vendorName?: string;
  expenseDate: string;
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer';
  approvedBy: string;
  receiptImage?: string;
  notes: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  gstin?: string;
  address: string;
  categorySupplied: string;
  rating: number;
  pendingBalance: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDelivery: string;
  items: {
    rawMaterialId: string;
    rawMaterialName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
  }[];
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Received' | 'Paid' | 'Cancelled';
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  role: 'Production Supervisor' | 'Pickle Chef' | 'Packing Specialist' | 'Inventory Lead' | 'Sales Executive' | 'Accountant' | 'Delivery Driver';
  phone: string;
  email: string;
  joiningDate: string;
  dailyWageOrSalary: number; // e.g. Monthly salary or daily rate
  salaryType: 'Monthly' | 'Daily Rate';
  bankAccount: string;
  ifscCode: string;
  status: 'Active' | 'On Leave' | 'Resigned';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  status: 'Present' | 'Absent' | 'Half Day' | 'On Leave';
  inTime?: string;
  outTime?: string;
  overtimeHours?: number;
  notes?: string;
}

export interface SalarySlip {
  id: string;
  employeeId: string;
  employeeName: string;
  monthYear: string; // e.g. "2026-08"
  baseSalary: number;
  presentDays: number;
  absentDays: number;
  overtimePay: number;
  bonus: number;
  deductions: number;
  netPayable: number;
  status: 'Pending' | 'Paid';
  paymentDate?: string;
}

export interface DailyReport {
  id: string;
  reportDate: string;
  submittedBy: string;
  userRole: Role;
  todaysOrdersCount: number;
  todaysRevenue: number;
  todaysExpenses: number;
  todaysCollections: number;
  pendingPaymentsCount: number;
  duePaymentsTotal: number;
  deliveriesCompleted: number;
  productionCompletedKg: number;
  stockAddedJars: number;
  stockRemovedJars: number;
  lowStockItemsCount: number;
  problemsFaced: string;
  solutionsApplied: string;
  importantNotes: string;
  tomorrowsPlan: string;
  attachments?: string[];
  businessSummary: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userName: string;
  userRole: Role;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
}

export type AuditLog = ActivityLog;

export interface SystemSettings {
  companyName: string;
  tagline: string;
  fssaiLicenseNo: string;
  gstin: string;
  phone: string;
  email: string;
  address: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  invoicePrefix: string;
  defaultTaxRate: number;
  currencySymbol: string;
  autoBackup: boolean;
  theme: 'dark' | 'light' | 'system';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'info' | 'success' | 'alert';
  timestamp: string;
  read: boolean;
  linkModule?: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueDate: string;
  category: 'Payment Due' | 'Batch Curing' | 'FSSAI Renewal' | 'GST Filing' | 'Raw Material Restock';
  status: 'Pending' | 'Completed';
  assignedToRole: Role;
}
