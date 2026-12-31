import "dotenv/config";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./config.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email?.includes("@") || !password || password.length < 6)
    return res.status(400).json({ error: "Name, valid email and 6+ character password required" });

  const hash = await bcrypt.hash(password, 10);   // shaffer l password
  db.query("INSERT INTO users (name, email, password) VALUES (?,?,?)",
    [name, email, hash], (err) => {
      if (err?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Email already used" });
      if (err) return res.status(500).json({ error: err.sqlMessage });
      res.status(201).json({ message: "Account created" });
    });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: "Wrong email or password" });

    const token = jwt.sign({ id: user.id, role: user.role },   // l "bita2a"
      process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, name: user.name, role: user.role });
  });
});

export function requireAuth(req, res, next) {      // fi bita2a?
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
}

export function requireAdmin(req, res, next) {     // admin?
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admins only" });
  next();
}

export default router;