console.log("app.js çalıştı");

// PERSONEL KAYDET
function kaydet() {
    console.log("KAYDET TETİKLENDİ");
    const form = document.getElementById("personelForm");

    if(!form.p_id.value || !form.ad.value) {
        alert("Lütfen gerekli alanları doldurun!");
        return;
    }

    fetch("http://localhost:3000/personel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            p_id: form.p_id.value,
            ad: form.ad.value,
            soyad: form.soyad.value,
            gorev: form.gorev.value
        })
    })
    .then(r => r.text())
    .then(d => alert(d))
    .catch(err => console.error("Hata oluştu:", err));
}

// TREN KAYDET
function trenKaydet() {
    console.log("TREN KAYDET TETİKLENDİ");
    const form = document.getElementById("trenForm");

    fetch("http://localhost:3000/tren", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            t_id: form.t_id.value,
            c_id: form.c_id.value,
            h_id: form.h_id.value,
            tarih: form.tarih.value
        })
    })
    .then(r => r.text())
    .then(d => alert(d))
    .catch(err => console.error("Hata oluştu:", err));
}

// SEFER KAYDET
function seferKaydet() {
    console.log("SEFER KAYDET TETİKLENDİ");
    const form = document.getElementById("seferForm");

    fetch("http://localhost:3000/sefer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            s_id: form.s_id.value,
            nereden: form.nereden.value,
            nereye: form.nereye.value,
            t_id: form.t_id.value
        })
    })
    .then(r => r.text())
    .then(d => alert(d))
    .catch(err => console.error("Hata oluştu:", err));
}
function personelListele() {
    fetch("http://localhost:3000/personel")
    .then(r => r.json())
    .then(data => {

        const table = document.getElementById("personelTable");
        table.innerHTML = "";

        data.forEach(p => {
            table.innerHTML += `
                <tr>
                    <td>${p.p_id}</td>
                    <td>${p.ad}</td>
                    <td>${p.soyad}</td>
                    <td>${p.gorev}</td>
                    <td><button onclick="personelGuncelle(${p.p_id})">
      Güncelle
    </button></td>
    <td><button onclick="personelSil(${p.p_id})">
      Sil
    </button></td>
                </tr>
            `;
        });
    });
}
function trenListele() {
    fetch("http://localhost:3000/tren")
    .then(r => r.json())
    .then(data => {

        const table = document.getElementById("trenTable");
        table.innerHTML = "";

        data.forEach(t => {
            table.innerHTML += `
                <tr>
                    <td>${t.t_id}</td>
                    <td>${t.c_id}</td>
                    <td>${t.h_id}</td>
                    <td>${t.tarih}</td>
                    <td><button onclick="trenGuncelle('${t.t_id}')">
      Güncelle
    </button></td>
    <td><button onclick="trenSil(${t.t_id})">
      Sil
    </button></td>
                </tr>
            `;
        });
    });
}
function seferListele() {
    fetch("http://localhost:3000/sefer")
    .then(r => r.json())
    .then(data => {

        const table = document.getElementById("seferTable");
        table.innerHTML = "";

        data.forEach(s => {
            table.innerHTML += `
                <tr>
                    <td>${s.s_id}</td>
                    <td>${s.t_id}</td>
                    <td>${s.nereden}</td>
                    <td>${s.nereye}</td>
                    <td>${s.tarih}</td>
                    <td><button onclick="seferGuncelle('${s.s_id}')">
      Güncelle
    </button></td>
    <td><button onclick="seferSil(${s.s_id})">
      Sil
    </button></td>
                </tr>
            `;
        });
    });
}
function personelGuncelle(id) {
    console.log("GELEN ID:", id);
    console.log(id);
    const ad = prompt("Yeni Ad:");
    const soyad = prompt("Yeni Soyad:");

    fetch("http://localhost:3000/personel/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ad, soyad })
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        personelListele();
    });
}
function trenGuncelle(id) {

    const c_id = prompt("Conductor ID:");
    const h_id = prompt("Hostes ID:");
    const tarih = prompt("Tarih (YYYY-MM-DD):");

    fetch("http://localhost:3000/tren/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            c_id,
            h_id,
            tarih
        })
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        trenListele(); // tabloyu yenile
    });
}
function seferGuncelle(id) {

    const nereden = prompt("Nereden:");
    const nereye = prompt("Nereye:");

    fetch("http://localhost:3000/sefer/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nereden,
            nereye
        })
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        seferListele();
    });
}
function personelSil(id) {

    if (!confirm("Bu personeli silmek istiyor musun?")) {
        return;
    }

    fetch("http://localhost:3000/personel/" + id, {
        method: "DELETE"
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        personelListele();
    })
    .catch(err => console.log(err));
}
function trenSil(id) {

    if (!confirm("Bu treni silmek istiyor musun?")) {
        return;
    }

    fetch("http://localhost:3000/tren/" + id, {
        method: "DELETE"
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        trenListele();
    })
    .catch(err => console.log(err));
}
function seferSil(id) {

    if (!confirm("Bu seferi silmek istiyor musun?")) {
        return;
    }

    fetch("http://localhost:3000/sefer/" + id, {
        method: "DELETE"
    })
    .then(r => r.text())
    .then(d => {
        alert(d);
        seferListele();
    })
    .catch(err => console.log(err));
}
function seferListele2() {

    fetch("http://localhost:3000/sefer")
    .then(r => r.json())
    .then(data => {

        const table = document.getElementById("seferTable");

        table.innerHTML = "";

        data.forEach(s => {

            table.innerHTML += `
                <tr>
                    <td>${s.s_id}</td>
                    <td>${s.nereye}</td>
                    <td>${s.nereden}</td>
                    <td>${s.t_id}</td>
                    <td>${s.tarih}</td>

                    <td>
                        <button onclick="seferSec(
                            '${s.t_id}',
                            '${s.nereye}',
                            '${s.nereden}'
                        )">
                            Sefer Seç
                        </button>
                    </td>
                </tr>
            `;
        });

    })
    .catch(err => console.log(err));
}
function seferSec(t_id, nereye, nereden) {

    const form = document.getElementById("yolcuForm");

    fetch("http://localhost:3000/yolcu", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            y_id: form.y_id.value,
            ad: form.ad.value,
            soyad: form.soyad.value,
            d_tarihi: form.d_tarihi.value,
            cinsiyet: form.cinsiyet.value,
            yas: form.yas.value,

            nereye: nereye,
            nereden: nereden,
            t_id: t_id

        })

    })
    .then(r => r.text())
    .then(d => alert(d))
    .catch(err => console.log(err));
}