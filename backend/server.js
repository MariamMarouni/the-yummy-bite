import express from "express";   // library l server
import cors from "cors";         // smah lal React yehke ma3o
import db from "./config.js";
const app = express();           // 3mel l server
app.use(cors());
app.use(express.json());         // 2ra JSON

app.get("/", (req, res) => res.send("Yummy Bite API 🍰"));  // route lal test
app.get("/products", (req, res) => {
  db.query("SELECT * FROM products", (err, rows) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(rows);
  });
});
app.listen(5000, () => console.log("Server on port 5000"));