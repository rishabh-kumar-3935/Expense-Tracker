import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/mysql.js";

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";

export async function signup(req, res) {
  try {
    const { fullName, email, password, username } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password || !username?.trim()) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE email = ? OR username = ?", [email, username]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email or username taken" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [{ insertId }] = await pool.query(
      "INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)",
      [fullName, username, email, hashed]
    );

    return res.status(201).json({
      message: "User created",
      user: { id: insertId, fullName, username, email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Signup failed" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const [rows] = await pool.query(
      "SELECT id, name, username, email, password FROM users WHERE email = ? OR username = ?",
      [email, email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "2h" });

    return res.json({
      message: "Logged in",
      token,
      user: { id: user.id, name: user.name, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login failed" });
  }
}
