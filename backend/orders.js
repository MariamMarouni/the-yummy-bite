import express from "express";
import db from "./config.js";
import { requireAuth, requireAdmin } from "./auth.js";

const router = express.Router();
const fail = (res, err) => res.status(500).json({ error: err.sqlMessage });

router.post("/orders", requireAuth, (req, res) => {
  const { phone, location, additionalRequests, items } = req.body || {};
  if (!phone || !location || !Array.isArray(items) || items.length === 0 ||
      !items.every((i) => Number.isInteger(i?.quantity) && i.quantity > 0))
    return res.status(400).json({ error: "Phone, location and items are required" });

  // l as3ar mnjibon men l database, mesh men React (ta ma 7ada yghesh)
  const sql = `SELECT p.id, p.name, s.name AS size, s.price
    FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE p.id IN (?)`;
  db.query(sql, [items.map((i) => i.productId)], (err, prices) => {
    if (err) return fail(res, err);

    let total = 0;
    const rows = [];
    for (const i of items) {
      const f = prices.find((p) => p.id === i.productId && p.size === i.sizeName);
      if (!f) return res.status(400).json({ error: "Invalid item" });
      total += Number(f.price) * i.quantity;
      rows.push([f.name, f.size, f.price, i.quantity]);
    }

    db.query("INSERT INTO orders (user_id, phone, location, additional_requests, total) VALUES (?,?,?,?,?)",
      [req.user.id, phone, location, additionalRequests, total], (err, order) => {
        if (err) return fail(res, err);
        const values = rows.map((r) => [order.insertId, ...r]);
        db.query("INSERT INTO order_items (order_id, product_name, size_name, price, quantity) VALUES ?",
          [values], (err) => {
            if (err) {
              db.query("DELETE FROM orders WHERE id = ?", [order.insertId]);
              return fail(res, err);
            }
            res.status(201).json({ message: "Order placed", id: order.insertId });
          });
      });
  });
});

// l customer byshouf bas orders-o
router.get("/orders/mine", requireAuth, (req, res) => {
  db.query("SELECT * FROM orders WHERE user_id = ?", [req.user.id],
    (err, rows) => (err ? fail(res, err) : res.json(rows)));
});

// l admin byshouf l kel
router.get("/orders", requireAuth, requireAdmin, (req, res) => {
  db.query("SELECT o.*, u.name, u.email FROM orders o JOIN users u ON u.id = o.user_id",
    (err, rows) => (err ? fail(res, err) : res.json(rows)));
});

router.put("/orders/:id", requireAuth, requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!["pending", "ready", "delivered", "cancelled"].includes(status))
    return res.status(400).json({ error: "Invalid status" });
  db.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id],
    (err) => (err ? fail(res, err) : res.json({ message: "Status updated" })));
});

router.post("/messages", (req, res) => {
  const { name, email, subject, feedback } = req.body || {};
  if (!name || !email || !subject || !feedback)
    return res.status(400).json({ error: "All fields are required" });
  db.query("INSERT INTO messages (name, email, subject, feedback) VALUES (?,?,?,?)",
    [name, email, subject, feedback],
    (err) => (err ? fail(res, err) : res.status(201).json({ message: "Message sent" })));
});

router.get("/messages", requireAuth, requireAdmin, (req, res) => {
  db.query("SELECT * FROM messages",
    (err, rows) => (err ? fail(res, err) : res.json(rows)));
});

export default router;