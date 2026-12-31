import express from "express";   // library l server
import cors from "cors";         // smah lal React yehke ma3o
import db from "./config.js";
const app = express();           // 3mel l server
app.use(cors());
app.use(express.json());         // 2ra JSON

app.get("/", (req, res) => res.send("Yummy Bite API 🍰"));  // route lal test
app.get("/products", (req, res) => {
  //bade jib l cakes
  db.query("SELECT * FROM products", (err, products) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });

    //bade jib kel l sizes
    db.query("SELECT * FROM product_sizes", (err, sizes) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });

      // la kel cake, bade 7ott l sizes taba3o
      const result = products.map((p) => ({
        ...p,
        sizes: sizes.filter((s) => s.product_id === p.id),
      }));

      res.json(result);
    });
  });
});
app.listen(5000, () => console.log("Server on port 5000"));