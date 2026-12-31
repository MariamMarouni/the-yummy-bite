import express from "express";   // library l server
import cors from "cors";         // smah lal React yehke ma3o
import db from "./config.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import router,{requireAdmin,requireAuth} from "./auth.js";
import orders from "./orders.js";

const app = express();           // 3mel l server
app.use(cors());
app.use(express.json());         // 2ra JSON
app.use(router);
app.use(orders);


fs.mkdirSync("uploads", { recursive: true });   // folder lal suwar
app.use("/uploads", express.static("uploads")); // ta tben l soura

const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) =>                // esem jdid la kel soura
      cb(null, Date.now() + path.extname(file.originalname)),
  }),
});

// l sizes byousalo text, mn7awelon la list w mnfa7ison
function readSizes(text) {
  try {
    const list = JSON.parse(text);
    const ok = list.length > 0 &&
      list.every((s) => s.name && s.serves > 0 && s.price > 0);
    return ok ? list : null;
  } catch {
    return null;
  }
}

function saveSizes(productId, sizes, res, message) {
  const rows = sizes.map((s) => [productId, s.name, s.serves, s.price]);
  db.query("INSERT INTO product_sizes (product_id, name, serves, price) VALUES ?", [rows], (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message, id: Number(productId) });
  });
}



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

app.post("/products",requireAuth,requireAdmin, upload.single("image"), (req, res) => {
  const { name, description } = req.body || {};
  const sizes = readSizes(req.body?.sizes);
  if (!name || !sizes || !req.file)
    return res.status(400).json({ error: "Name, image and sizes are required" });

  db.query("INSERT INTO products (name, description, image) VALUES (?,?,?)",
    [name, description, req.file.filename], (err, data) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });
      saveSizes(data.insertId, sizes, res, "Product added");
    });
});

app.put("/products/:id",requireAuth,requireAdmin, upload.single("image"), (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body || {};
  const sizes = readSizes(req.body?.sizes);
  if (!name || !sizes)
    return res.status(400).json({ error: "Name and sizes are required" });

  // COALESCE: iza ma fi soura jdide, khalle l adime
  db.query("UPDATE products SET name=?, description=?, image=COALESCE(?, image) WHERE id=?",
    [name, description, req.file?.filename ?? null, id], (err, data) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });
      if (data.affectedRows === 0) return res.status(404).json({ error: "Not found" });

      db.query("DELETE FROM product_sizes WHERE product_id=?", [id], (err) => {
        if (err) return res.status(500).json({ error: err.sqlMessage });
        saveSizes(id, sizes, res, "Product updated");
      });
    });
});

app.delete("/products/:id",requireAuth,requireAdmin, (req, res) => {
  db.query("DELETE FROM products WHERE id=?", [req.params.id], (err, data) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (data.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Product deleted" });   // l sizes byenmaso ma3o
  });
});


app.listen(5000, () => console.log("Server on port 5000"));