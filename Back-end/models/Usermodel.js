const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    sessionHash: String, sessionUntil: Date,
    recoveryHash: String, recoveryUntil: Date,
    username: { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
