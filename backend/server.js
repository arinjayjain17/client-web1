const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/phytolabs')
  .then(() => console.log('✅ Database Connected'))
  .catch(err => console.error('❌ Database Error:', err));

// --- SCHEMAS ---

// 1. CLIENT SCHEMA (New!)
const clientSchema = new mongoose.Schema({
    name: String,
    company: String,
    email: String,
    region: String
});
const Client = mongoose.model('Client', clientSchema);

// 2. ORDER SCHEMA (Updated with Currency)
const orderSchema = new mongoose.Schema({
    clientId: String, // Links to Client
    clientName: String, // Saved for easy display
    destination: String,
    amount: Number,
    currency: String, // e.g., 'USD', 'INR'
    status: String,
    date: { type: Date, default: Date.now },
    product: String
});
const Order = mongoose.model('Order', orderSchema);

// 3. PRODUCT SCHEMA
const productSchema = new mongoose.Schema({
    name: String,
    category: String,
    stock: Number,
    unit: String,
    status: String
});
const Product = mongoose.model('Product', productSchema);


// --- ROUTES ---

// LOGIN
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'admin123') res.json({ token: 'phyto_secret_key' });
    else res.status(401).json({ error: 'Invalid Credentials' });
});

// CLIENT ROUTES
app.get('/api/clients', async (req, res) => {
    const clients = await Client.find();
    res.json(clients);
});
app.post('/api/clients', async (req, res) => {
    const newClient = new Client(req.body);
    await newClient.save();
    res.json(newClient);
});

// ORDER ROUTES
app.get('/api/orders', async (req, res) => {
    const orders = await Order.find();
    res.json(orders);
});
app.post('/api/orders', async (req, res) => {
    const newOrder = new Order(req.body);
    await newOrder.save();
    res.json(newOrder);
});
app.delete('/api/orders/:id', async (req, res) => {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
});

// INVENTORY ROUTES
app.get('/api/inventory', async (req, res) => {
    const items = await Product.find();
    res.json(items);
});
app.post('/api/inventory', async (req, res) => {
    const newItem = new Product(req.body);
    await newItem.save();
    res.json(newItem);
});
app.delete('/api/inventory/:id', async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on Port ${PORT}`);
});