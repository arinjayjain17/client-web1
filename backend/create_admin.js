const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// 1. Connect to Database
mongoose.connect('mongodb://127.0.0.1:27017/globaltrade')
  .then(() => console.log("✅ Database Connected"))
  .catch(err => console.error("❌ DB Connection Error:", err));

// 2. Define User Schema
const User = mongoose.model('User', new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
}));

async function createAdmin() {
    try {
        // 3. Delete old admin if exists
        await User.deleteOne({ username: "admin" });
        console.log("🗑️  Old admin deleted (if existed).");

        // 4. Create new Admin
        const hashedPassword = await bcrypt.hash("admin123", 10);
        const admin = new User({ 
            username: "admin", 
            password: hashedPassword 
        });

        await admin.save();
        console.log("🎉 SUCCESS: Admin user created!");
        console.log("👉 Username: admin");
        console.log("👉 Password: admin123");
        
    } catch (err) {
        console.error("❌ FAILURE:", err);
    } finally {
        mongoose.connection.close();
    }
}

createAdmin();