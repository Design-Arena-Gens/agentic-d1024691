const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'manager', 'staff', 'waiter'), defaultValue: 'staff' },
  storeId: { type: DataTypes.UUID },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Store = sequelize.define('Store', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('restaurant', 'retail', 'both'), defaultValue: 'both' },
  address: { type: DataTypes.TEXT },
  phone: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  logo: { type: DataTypes.TEXT },
  settings: { type: DataTypes.JSON, defaultValue: {} },
  subscriptionPlan: { type: DataTypes.STRING, defaultValue: 'free' },
  subscriptionExpiry: { type: DataTypes.DATE },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Product = sequelize.define('Product', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  category: { type: DataTypes.STRING },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  cost: { type: DataTypes.DECIMAL(10, 2) },
  sku: { type: DataTypes.STRING },
  barcode: { type: DataTypes.STRING },
  image: { type: DataTypes.TEXT },
  variants: { type: DataTypes.JSON, defaultValue: [] },
  addons: { type: DataTypes.JSON, defaultValue: [] },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  lowStockThreshold: { type: DataTypes.INTEGER, defaultValue: 10 },
  batch: { type: DataTypes.STRING },
  expiryDate: { type: DataTypes.DATE },
  taxRate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Category = sequelize.define('Category', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  image: { type: DataTypes.TEXT },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Order = sequelize.define('Order', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  orderNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
  type: { type: DataTypes.ENUM('dine-in', 'takeaway', 'delivery', 'retail'), defaultValue: 'retail' },
  tableId: { type: DataTypes.UUID },
  customerId: { type: DataTypes.UUID },
  items: { type: DataTypes.JSON, allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  paymentMethod: { type: DataTypes.ENUM('cash', 'card', 'upi', 'wallet', 'split'), defaultValue: 'cash' },
  paymentDetails: { type: DataTypes.JSON, defaultValue: {} },
  status: { type: DataTypes.ENUM('pending', 'preparing', 'ready', 'completed', 'cancelled'), defaultValue: 'pending' },
  notes: { type: DataTypes.TEXT },
  waiterId: { type: DataTypes.UUID },
  isSynced: { type: DataTypes.BOOLEAN, defaultValue: false },
  createdBy: { type: DataTypes.UUID },
});

const Table = sequelize.define('Table', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  number: { type: DataTypes.STRING, allowNull: false },
  capacity: { type: DataTypes.INTEGER, defaultValue: 4 },
  status: { type: DataTypes.ENUM('available', 'occupied', 'reserved'), defaultValue: 'available' },
  position: { type: DataTypes.JSON, defaultValue: { x: 0, y: 0 } },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Customer = sequelize.define('Customer', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, unique: true },
  email: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  birthday: { type: DataTypes.DATE },
  anniversary: { type: DataTypes.DATE },
  segment: { type: DataTypes.ENUM('new', 'regular', 'loyal', 'vip', 'inactive'), defaultValue: 'new' },
  totalOrders: { type: DataTypes.INTEGER, defaultValue: 0 },
  totalSpent: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  loyaltyPoints: { type: DataTypes.INTEGER, defaultValue: 0 },
  lastVisit: { type: DataTypes.DATE },
  notes: { type: DataTypes.TEXT },
});

const Supplier = sequelize.define('Supplier', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  contactPerson: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  gst: { type: DataTypes.STRING },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

const Purchase = sequelize.define('Purchase', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  supplierId: { type: DataTypes.UUID, allowNull: false },
  invoiceNumber: { type: DataTypes.STRING },
  items: { type: DataTypes.JSON, allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  paymentStatus: { type: DataTypes.ENUM('pending', 'partial', 'paid'), defaultValue: 'pending' },
  notes: { type: DataTypes.TEXT },
});

const Expense = sequelize.define('Expense', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  paymentMethod: { type: DataTypes.STRING },
  receipt: { type: DataTypes.TEXT },
});

const Campaign = sequelize.define('Campaign', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('whatsapp', 'sms', 'email'), defaultValue: 'whatsapp' },
  message: { type: DataTypes.TEXT, allowNull: false },
  targetSegment: { type: DataTypes.STRING },
  scheduledAt: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('draft', 'scheduled', 'sent', 'failed'), defaultValue: 'draft' },
  sentCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  deliveredCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  openedCount: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const Feedback = sequelize.define('Feedback', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  customerId: { type: DataTypes.UUID },
  orderId: { type: DataTypes.UUID },
  rating: { type: DataTypes.INTEGER, allowNull: false },
  comment: { type: DataTypes.TEXT },
  sentiment: { type: DataTypes.ENUM('positive', 'neutral', 'negative') },
  type: { type: DataTypes.ENUM('csat', 'nps'), defaultValue: 'csat' },
});

const AIInsight = sequelize.define('AIInsight', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  type: { type: DataTypes.ENUM('forecast', 'recommendation', 'alert', 'trend'), allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  data: { type: DataTypes.JSON, defaultValue: {} },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
});

const PrinterConfig = sequelize.define('PrinterConfig', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  storeId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('receipt', 'kitchen', 'bar'), defaultValue: 'receipt' },
  connectionType: { type: DataTypes.ENUM('bluetooth', 'usb', 'wifi'), defaultValue: 'usb' },
  address: { type: DataTypes.STRING },
  settings: { type: DataTypes.JSON, defaultValue: {} },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
});

Store.hasMany(User, { foreignKey: 'storeId' });
User.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Product, { foreignKey: 'storeId' });
Product.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Category, { foreignKey: 'storeId' });
Category.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Order, { foreignKey: 'storeId' });
Order.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Table, { foreignKey: 'storeId' });
Table.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Customer, { foreignKey: 'storeId' });
Customer.belongsTo(Store, { foreignKey: 'storeId' });

Customer.hasMany(Order, { foreignKey: 'customerId' });
Order.belongsTo(Customer, { foreignKey: 'customerId' });

Table.hasMany(Order, { foreignKey: 'tableId' });
Order.belongsTo(Table, { foreignKey: 'tableId' });

User.hasMany(Order, { as: 'WaiterOrders', foreignKey: 'waiterId' });
Order.belongsTo(User, { as: 'Waiter', foreignKey: 'waiterId' });

Store.hasMany(Supplier, { foreignKey: 'storeId' });
Supplier.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Purchase, { foreignKey: 'storeId' });
Purchase.belongsTo(Store, { foreignKey: 'storeId' });

Supplier.hasMany(Purchase, { foreignKey: 'supplierId' });
Purchase.belongsTo(Supplier, { foreignKey: 'supplierId' });

Store.hasMany(Expense, { foreignKey: 'storeId' });
Expense.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Campaign, { foreignKey: 'storeId' });
Campaign.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(Feedback, { foreignKey: 'storeId' });
Feedback.belongsTo(Store, { foreignKey: 'storeId' });

Customer.hasMany(Feedback, { foreignKey: 'customerId' });
Feedback.belongsTo(Customer, { foreignKey: 'customerId' });

Order.hasMany(Feedback, { foreignKey: 'orderId' });
Feedback.belongsTo(Order, { foreignKey: 'orderId' });

Store.hasMany(AIInsight, { foreignKey: 'storeId' });
AIInsight.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(PrinterConfig, { foreignKey: 'storeId' });
PrinterConfig.belongsTo(Store, { foreignKey: 'storeId' });

module.exports = {
  sequelize,
  User,
  Store,
  Product,
  Category,
  Order,
  Table,
  Customer,
  Supplier,
  Purchase,
  Expense,
  Campaign,
  Feedback,
  AIInsight,
  PrinterConfig,
};
