const connection = require("../connection");

exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const query =
    "SELECT id, name, email, isAdmin FROM users WHERE email = ? AND password = ?";

  connection.query(query, [email, password], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.status(200).json({
      message: "Login successful",
      user: results[0],
    });
  });
};

exports.getAllUsers = (req, res) => {
  const query = "SELECT id, name, email, isAdmin FROM users";

  connection.query(query, (err, results) => {
    if (err) {
      console.error("Get users error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    res.status(200).json({
      message: "Users fetched successfully",
      users: results,
    });
  });
};
