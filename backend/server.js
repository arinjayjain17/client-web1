const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // New: For encryption
const jwt = require('jsonwebtoken'); // New: For tokens

const app = express();
const PORT = 3000;
const SECRET_KEY = "phytolabs_super_secret_key"; // In production, hide this in .env

// Middleware
app.use(cors());
app.use(express.json());

// 1. Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/globaltrade', {
    serverSelectionTimeoutMS: 5000
})
.then(() => console.log("✅ Database Connected"))
.catch(err => console.error("❌ DB Error:", err));

// ---------------- MODELS ----------------

// Order Model
const Order = mongoose.model('Order', new mongoose.Schema({
    clientName: String,
    destination: String,
    status: String,
    amount: Number,
    date: { type: Date, default: Date.now }
}));

// User Model (New!)
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// ---------------- ROUTES ----------------

// GET Orders
app.get('/api/orders', async (req, res) => {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
});

// POST Order
app.post('/api/orders', async (req, res) => {
    try {
        const newOrder = await new Order(req.body).save();
        res.status(201).json(newOrder);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// --- AUTHENTICATION ROUTES (New!) ---

// 1. REGISTER (Run this ONCE to create your admin, then delete or hide this route)
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        // Encrypt the password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = new User({ username, password: hashedPassword });
        await newUser.save();
        
        res.json({ message: "Admin Created Successfully" });
    } catch (err) {
        res.status(500).json({ error: "Error creating user" });
    }
});

// 2. LOGIN (The real check)
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find user in DB
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ error: "User not found" });

        // Check Password (compare plain text vs encrypted DB hash)
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        // Generate Token
        const token = jwt.sign({ id: user._id }, SECRET_KEY, { expiresIn: '1h' });
        
        res.json({ token, message: "Login Successful" });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
});