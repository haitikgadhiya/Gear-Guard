const User = require("../models/Usermodel.js");
const bcrypt = require("bcrypt");

exports.checkEmail = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email required" });
  }

  res.status(200).json({ message: "Contact your administrator for a recovery code" });
};

exports.resetPassword = async (req, res) => {
  const { email, password, code } = req.body;

  if (!email || !password || typeof code !== "string" || !code) {
    return res.status(400).json({ message: "All fields required" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const updated = await User.findOneAndUpdate(
    { email, recoveryHash: require("../access").digest(code), recoveryUntil: {$gt:new Date()} },
    { $set:{password:hashedPassword}, $unset:{recoveryHash:1,recoveryUntil:1,sessionHash:1,sessionUntil:1} }
  );

  if (!updated) {
    return res.status(404).json({ message: "Invalid or expired recovery code" });
  }

  res.status(200).json({ message: "Password updated successfully" });
};
