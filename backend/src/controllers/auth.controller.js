import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/mysql.js";

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";

export async function signup(req, res) {
  const { fullName, email, password, username } = req.body;

  if (!fullName?.trim() || !email?.trim() || !password || !username?.trim()) {
    return res.status(400).json({ message: "Full name, username, email and password are required." });
  }

  try {
    const [existingUsers] = await pool.query("SELECT id FROM users WHERE email = ? OR username = ?", [email, username]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: "Email or username already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)",
      [fullName, username, email, hashedPassword]
    );

    return res.status(201).json({
      message: "User created successfully.",
      user: { id: result.insertId, fullName, username, email },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Unable to register user.", error: error.message });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  const identifier = email?.trim();

  if (!identifier || !password) {
    return res.status(400).json({ message: "Email or username and password are required." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, name, username, email, password FROM users WHERE email = ? OR username = ?",
      [identifier, identifier]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      message: "Login successful.",
      token,
      user: { id: user.id, name: user.name, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Unable to login.", error: error.message });
  }
}
