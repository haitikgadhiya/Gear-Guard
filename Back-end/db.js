const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection failed. Check MONGO_URI and network access.");
        process.exit(1);
    }
};

module.exports = connectDB;
