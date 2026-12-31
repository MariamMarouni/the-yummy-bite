import express from "express";   // library l server
import cors from "cors";         // smah lal React yehke ma3o

const app = express();           // 3mel l server
app.use(cors());
app.use(express.json());         // 2ra JSON

app.get("/", (req, res) => res.send("Yummy Bite API 🍰"));  // route lal test

app.listen(5000, () => console.log("Server on port 5000"));