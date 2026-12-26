const {generate,digest} = require("../access");
const User = require("../models/Usermodel.js");
const bcrypt = require("bcrypt");

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = generate();
  user.sessionHash = digest(token);
  user.sessionUntil = Date.now() + 12 * 3600000;
  await user.save();
  res.status(200).json({
    token,
    message: "Login successful",
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    }
  });
};
