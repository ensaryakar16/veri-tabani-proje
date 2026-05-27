console.log("ROUTES YÜKLENDİ");
console.log("SERVER DOSYASI ÇALIŞTI");
const express = require("express");
const sql = require("mssql");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// SQL SERVER CONFIG
const config = {
    user: "sa",
    password: "1234",
    server: "DESKTOP-BJS4FI3", // Bilgisayarının adını buraya yazdık
    database: "tcdd",
    options: {
        trustServerCertificate: true,
        instanceName: "SQLEXPRESS" // SQLEXPRESS eklentisini buraya taşıdık
    }
};

// BAĞLANTI
sql.connect(config)
.then(() => console.log("SQL Server bağlandı"))
.catch(err => console.log("Bağlantı hatası:", err));

/* ---------------- PERSONEL ---------------- */
app.post("/personel", async (req, res) => {
    const { p_id, ad, soyad, gorev } = req.body;

    try {
        await sql.query`
            INSERT INTO personel (p_id, ad, soyad)
            VALUES (${p_id}, ${ad}, ${soyad})
        `;

        if (gorev === "c") {
            await sql.query`
                INSERT INTO conductor (p_id, ad, soyad)
                VALUES (${p_id}, ${ad}, ${soyad})
            `;
        }

        if (gorev === "h") {
            await sql.query`
                INSERT INTO hostes (p_id, ad, soyad)
                VALUES (${p_id}, ${ad}, ${soyad})
            `;
        }

        res.send("Personel kaydedildi");

    } catch (err) {
        console.log(err);
        res.status(500).send("Hata");
    }
});

/* ---------------- TREN ---------------- */

/* ---------------- TREN ---------------- */
app.post("/tren", async (req, res) => {
    const { t_id, c_id, h_id, tarih } = req.body;

    try {
        // Tarih verisini SQL'in anlayacağı DATE formatına explicit olarak çeviriyoruz
        await sql.query`
            INSERT INTO tren (t_id, c_id, h_id, tarih)
            VALUES (${t_id}, ${c_id}, ${h_id}, CAST(${tarih} AS DATE))
        `;

        res.send("Tren başarıyla kaydedildi");

    } catch (err) {
        console.error("Tren Kayıt Hatası:", err.message);
        res.status(500).send("Veritabanı hatası: " + err.message);
    }
});

/* ---------------- SEFER ---------------- */
app.post("/sefer", async (req, res) => {
    const { s_id, nereden, nereye, t_id } = req.body;

    try {
        const result = await sql.query`
            SELECT tarih FROM tren WHERE t_id = ${t_id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).send("Tren yok");
        }

        const tarih = result.recordset[0].tarih;

        await sql.query`
            INSERT INTO sefer (s_id, nereden, nereye, t_id, tarih)
            VALUES (${s_id}, ${nereden}, ${nereye}, ${t_id}, ${tarih})
        `;

        res.send("Sefer kaydedildi");

    } catch (err) {
        console.log(err);
        res.status(500).send("Hata");
    }
});

app.listen(3000, () => {
    console.log("Server çalışıyor: http://localhost:3000");
});

app.get("/personel", async (req, res) => {
    try {
        const result = await sql.query(`
            SELECT p.p_id, p.ad, p.soyad,
            CASE 
                WHEN c.p_id IS NOT NULL THEN 'conductor'
                WHEN h.p_id IS NOT NULL THEN 'hostes'
                ELSE 'personel'
            END as gorev
            FROM personel p
            LEFT JOIN conductor c ON p.p_id = c.p_id
            LEFT JOIN hostes h ON p.p_id = h.p_id
        `);

        res.json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).send("Hata");
    }
});
app.get("/tren", async (req, res) => {
  try {
    const result = await sql.query("SELECT * FROM tren");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/sefer", async (req, res) => {
  try {
    const result = await sql.query("SELECT * FROM sefer");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).send(err.message);
  }
});
app.put("/tren/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { c_id, h_id, tarih } = req.body;

        const request = new sql.Request();

        await request
            .input("id", sql.VarChar, id)
            .input("c_id", sql.VarChar, c_id)
            .input("h_id", sql.VarChar, h_id)
            .input("tarih", sql.Date, tarih)
            .query(`
                UPDATE tren
                SET c_id = @c_id,
                    h_id = @h_id,
                    tarih = @tarih
                WHERE t_id = @id
            `);

        res.send("Tren güncellendi");
    } catch (err) {
        res.status(500).send(err.message);
    }
});
app.put("/sefer/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { nereden, nereye } = req.body;

        const request = new sql.Request();

        await request
            .input("id", sql.VarChar, id)
            .input("nereden", sql.NVarChar, nereden)
            .input("nereye", sql.NVarChar, nereye)
            .query(`
                UPDATE sefer
                SET nereden = @nereden,
                    nereye = @nereye
                WHERE s_id = @id
            `);

        res.send("Sefer güncellendi");
    } catch (err) {
        res.status(500).send(err.message);
    }
});
app.put("/personel/:id", async (req, res) => {
    console.log("PERSONEL PUT ÇALIŞTI");
    try {
        const id = Number(req.params.id);
        const { ad, soyad } = req.body;

        console.log("BACKEND ID:", id);

        const request = new sql.Request();

        await request
            .input("id", sql.Int, id)
            .input("ad", sql.NVarChar, ad)
            .input("soyad", sql.NVarChar, soyad)
            .query(`
                UPDATE personel
                SET ad = @ad,
                    soyad = @soyad
                WHERE p_id = @id
            `);

        res.send("Personel güncellendi");

    } catch (err) {
        console.log("SQL HATA:", err);
        res.status(500).send(err.message);
    }
});
app.delete("/personel/:id", async (req, res) => {

    try {

        const id = Number(req.params.id);

        await sql.query`
            DELETE FROM conductor WHERE p_id = ${id}
        `;

        await sql.query`
            DELETE FROM hostes WHERE p_id = ${id}
        `;

        await sql.query`
            DELETE FROM personel WHERE p_id = ${id}
        `;

        res.send("Personel silindi");

    } catch (err) {

        console.log(err);
        res.status(500).send(err.message);

    }
});
app.delete("/tren/:id", async (req, res) => {

    try {

        const id = req.params.id;

        await sql.query`
            DELETE FROM tren WHERE t_id = ${id}
        `;

        res.send("Tren silindi");

    } catch (err) {

        console.log(err);
        res.status(500).send(err.message);

    }
});
app.delete("/sefer/:id", async (req, res) => {

    try {

        const id = req.params.id;

        await sql.query`
            DELETE FROM sefer WHERE s_id = ${id}
        `;

        res.send("Sefer silindi");

    } catch (err) {

        console.log(err);
        res.status(500).send(err.message);

    }
});
app.post("/yolcu", async (req, res) => {

    try {

        const {
            y_id,
            ad,
            soyad,
            d_tarihi,
            cinsiyet,
            yas,
            nereye,
            nereden,
            t_id
        } = req.body;

        await sql.query`

            INSERT INTO yolcu
            (
                y_id,
                ad,
                soyad,
                d_tarihi,
                cinsiyet,
                nereye,
                nereden,
                yas,
                t_id
            )

            VALUES
            (
                ${y_id},
                ${ad},
                ${soyad},
                ${d_tarihi},
                ${cinsiyet},
                ${nereye},
                ${nereden},
                ${yas},
                ${t_id}
            )

        `;

        res.send("Yolcu kaydedildi");

    } catch (err) {

        console.log(err);
        res.status(500).send(err.message);

    }
});
