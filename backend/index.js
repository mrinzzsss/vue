const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const multer = require("multer");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "kopi",
  port: "3306",
});

db.connect((err) => {
  if (err) throw err;
  console.log("MySQL connected to kopi_kita_db");
});

// ===================== MENU ===================== //
app.get("/menu", (req, res) => {
  db.query(
    "SELECT id, name, description, price, tipe FROM menu",
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    }
  );
});

app.get("/menu/:id", (req, res) => {
  db.query(
    "SELECT * FROM menu WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.length === 0)
        return res.status(404).json({ error: "Menu tidak ditemukan" });
      res.json(result[0]);
    }
  );
});

app.get("/menu/:id/image", (req, res) => {
  db.query(
    "SELECT gambar FROM menu WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).send("Gagal mengambil gambar");
      if (result.length === 0 || !result[0].gambar)
        return res.status(404).send("Gambar tidak ditemukan");
      res.setHeader("Content-Type", "image/jpeg");
      res.send(result[0].gambar);
    }
  );
});

app.post("/menu", upload.single("gambar"), (req, res) => {
  const { name, description, price, tipe } = req.body;
  const gambar = req.file ? req.file.buffer : null;
  const sql =
    "INSERT INTO menu (name, description, price, tipe, gambar) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [name, description, price, tipe, gambar], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Menu berhasil ditambahkan" });
  });
});

app.put("/menu/:id", upload.single("gambar"), (req, res) => {
  const { name, description, price, tipe } = req.body;
  const gambar = req.file ? req.file.buffer : null;
  let sql = "UPDATE menu SET name=?, description=?, price=?, tipe=?";
  const params = [name, description, price, tipe];
  if (gambar) {
    sql += ", gambar=?";
    params.push(gambar);
  }
  sql += " WHERE id=?";
  params.push(req.params.id);
  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Menu berhasil diperbarui" });
  });
});

app.delete("/menu/:id", (req, res) => {
  const menuId = req.params.id;

  db.query(
    "DELETE FROM detail_transaksi WHERE menu_id = ?",
    [menuId],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      db.query("DELETE FROM menu WHERE id = ?", [menuId], (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json({ message: "Menu berhasil dihapus" });
      });
    }
  );
});

// ===================== TRANSAKSI ===================== //
app.get("/transaksi", (req, res) => {
  db.query(
    "SELECT * FROM transaksi ORDER BY created_at DESC",
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    }
  );
});

app.get("/transaksi/:id/detail", (req, res) => {
  const sql = `
    SELECT dt.id, m.name, m.price, dt.quantity
    FROM detail_transaksi dt
    JOIN menu m ON dt.menu_id = m.id
    WHERE dt.transaksi_id = ?
  `;
  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/transaksi", (req, res) => {
  const { type, name, email, notes, items } = req.body;
  const sql =
    "INSERT INTO transaksi (type, name, email, notes) VALUES (?, ?, ?, ?)";
  db.query(sql, [type, name, email, notes], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    const transaksiId = result.insertId;
    const detailValues = items.map((item) => [
      transaksiId,
      item.menu_id,
      item.quantity,
    ]);
    const sqlDetail =
      "INSERT INTO detail_transaksi (transaksi_id, menu_id, quantity) VALUES ?";
    db.query(sqlDetail, [detailValues], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ message: "Transaksi dan detail berhasil ditambahkan" });
    });
  });
});

app.delete("/transaksi/:id", (req, res) => {
  const { id } = req.params;
  db.query(
    "DELETE FROM detail_transaksi WHERE transaksi_id = ?",
    [id],
    (err1) => {
      if (err1) return res.status(500).json({ error: err1.message });

      db.query("DELETE FROM transaksi WHERE id = ?", [id], (err2, result) => {
        if (err2) return res.status(500).json({ error: err2.message });
        if (result.affectedRows === 0)
          return res.status(404).json({ error: "Transaksi tidak ditemukan" });
        res.json({ message: "Transaksi berhasil dihapus" });
      });
    }
  );
});

// ===================== DETAIL TRANSAKSI ===================== //
app.post("/detail-transaksi", (req, res) => {
  const { transaksi_id, menu_id, quantity } = req.body;
  const sql =
    "INSERT INTO detail_transaksi (transaksi_id, menu_id, quantity) VALUES (?, ?, ?)";
  db.query(sql, [transaksi_id, menu_id, quantity], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Detail transaksi berhasil ditambahkan" });
  });
});

app.put("/detail-transaksi/:id", (req, res) => {
  const { quantity } = req.body;
  const { id } = req.params;
  db.query(
    "UPDATE detail_transaksi SET quantity = ? WHERE id = ?",
    [quantity, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Detail transaksi berhasil diperbarui" });
    }
  );
});

app.delete("/detail-transaksi/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM detail_transaksi WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Detail transaksi berhasil dihapus" });
  });
});


// ===================== TRANSAKSI ===================== //
app.post("/transaksi", (req, res) => {
  const { id_user, id_menu, jumlah, total_harga } = req.body;
  const query = "INSERT INTO transaksi (id_user, id_menu, jumlah, total_harga) VALUES (?, ?, ?, ?)";
  db.query(query, [id_user, id_menu, jumlah, total_harga], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Transaksi berhasil ditambahkan", id: result.insertId });
  });
});

app.get("/transaksi", (req, res) => {
  const query = "SELECT * FROM transaksi";
  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);
});
