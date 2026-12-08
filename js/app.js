// Menyimpan produk sementara di keranjang
let keranjang = [];

// =============================
// FORMAT DAN KEAMANAN INPUT
// =============================

// Format angka menjadi Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

// Menghindari karakter HTML dari input pengguna
function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// =============================
// POP-UP PESAN DAN KONFIRMASI
// =============================

// Menampilkan pop-up. Mengembalikan Promise: true (OK) atau false (Batal)
function bukaPopup(teks, denganBatal) {
    return new Promise(function (selesai) {
        const lama = document.querySelector(".popup-overlay");
        if (lama) lama.remove();

        const overlay = document.createElement("div");
        overlay.className = "popup-overlay";

        const kotak = document.createElement("div");
        kotak.className = "popup-box";
        kotak.setAttribute("role", "dialog");
        kotak.setAttribute("aria-modal", "true");

        const pesan = document.createElement("p");
        pesan.className = "popup-pesan";
        pesan.textContent = teks;

        const aksi = document.createElement("div");
        aksi.className = "popup-aksi";

        function tutup(hasil) {
            document.removeEventListener("keydown", tombolKeyboard);
            overlay.remove();
            selesai(hasil);
        }

        function tombolKeyboard(e) {
            if (e.key === "Escape") tutup(false);
        }

        if (denganBatal) {
            const batal = document.createElement("button");
            batal.type = "button";
            batal.className = "popup-batal";
            batal.textContent = "Batal";
            batal.addEventListener("click", function () { tutup(false); });
            aksi.appendChild(batal);
        }

        const ok = document.createElement("button");
        ok.type = "button";
        ok.textContent = "OK";
        ok.addEventListener("click", function () { tutup(true); });
        aksi.appendChild(ok);

        kotak.appendChild(pesan);
        kotak.appendChild(aksi);
        overlay.appendChild(kotak);
        document.body.appendChild(overlay);
        document.addEventListener("keydown", tombolKeyboard);

        ok.focus();
    });
}

// Pengganti pop-up pesan bawaan browser: hanya menampilkan teks
function tampilPesan(teks) {
    return bukaPopup(teks, false);
}

// Pengganti pop-up konfirmasi bawaan browser: true (OK) atau false (Batal)
function tampilKonfirmasi(teks) {
    return bukaPopup(teks, true);
}

// =============================
// MEMASTIKAN DATA PRODUK AWAL
// =============================

function pastikanDataAwal() {
    const hasil = query(
        "SELECT COUNT(*) AS jumlah FROM produk"
    );

    // Jika tabel produk kosong, masukkan 10 produk awal
    if (hasil[0].jumlah === 0) {
        db.run(`
            INSERT INTO produk (nama, kategori, harga, stok)
            VALUES
                ('Indomie Goreng', 'Makanan', 3500, 50),
                ('Aqua 600ml', 'Minuman', 4000, 40),
                ('Teh Pucuk', 'Minuman', 5000, 30),
                ('Roti Coklat', 'Makanan', 6000, 25),
                ('Chitato', 'Snack', 10000, 20),
                ('SilverQueen', 'Snack', 15000, 15),
                ('Kopi Sachet', 'Minuman', 2500, 60),
                ('Susu Ultra Milk', 'Minuman', 7000, 35),
                ('Mie Sedaap', 'Makanan', 3500, 45),
                ('Biskuit Roma', 'Snack', 8000, 25);
        `);

        saveDB();

        console.log("10 produk awal berhasil ditambahkan.");
    }
}


// =============================
// CRUD PRODUK
// =============================

// Menampilkan produk dari database
function tampilkanProduk() {

    const produk = query(
        "SELECT * FROM produk ORDER BY id ASC"
    );

    const tabel =
        document.getElementById("tabelProduk");

    tabel.innerHTML = "";

    if (produk.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="6">
                    Belum ada produk.
                </td>
            </tr>
        `;

        tampilkanPilihanProduk();
        return;
    }

    produk.forEach((item, index) => {

        tabel.innerHTML += `
            <tr>

                <td>${index + 1}</td>

                <td>
                    ${escapeHTML(item.nama)}
                </td>

                <td>
                    <span class="kategori-badge">
                        ${escapeHTML(item.kategori)}
                    </span>
                </td>

                <td>
                    ${formatRupiah(item.harga)}
                </td>

                <td>
                    ${item.stok}
                </td>

                <td>

                    <button
                        class="btn-edit"
                        onclick="editProduk(${item.id})">
                        Edit
                    </button>

                    <button
                        class="btn-hapus"
                        onclick="hapusProduk(${item.id})">
                        Hapus
                    </button>

                </td>

            </tr>
        `;
    });

    tampilkanPilihanProduk();
}


// Menambah dan mengubah produk
document.getElementById("formProduk").addEventListener(
    "submit",
    function(e) {
        e.preventDefault();

        const id = document.getElementById("produkId").value;
        const nama = document.getElementById("nama").value.trim();
        const kategori = document.getElementById("kategori").value;
        const harga = Number(document.getElementById("harga").value);
        const stok = Number(document.getElementById("stok").value);

        if (
            !nama ||
            !kategori ||
            !Number.isInteger(harga) ||
            !Number.isInteger(stok) ||
            harga < 0 ||
            stok < 0
        ) {
            tampilPesan("Masukkan nama, kategori, harga, dan stok dengan benar!");
            return;
        }

        // Nama produk harus mengandung minimal satu huruf
        if (!/\p{L}/u.test(nama)) {
            tampilPesan("Nama produk harus mengandung minimal satu huruf!");
            return;
        }
        
        try {
            if (id) {
                execute(
                    `UPDATE produk
                     SET nama = ?, kategori = ?, harga = ?, stok = ?
                     WHERE id = ?`,
                    [nama, kategori, harga, stok, Number(id)]
                );

                tampilPesan("Produk berhasil diperbarui!");
            } else {
                execute(
                    `INSERT INTO produk (nama, kategori, harga, stok)
                    VALUES (?, ?, ?, ?)`,
                    [nama, kategori, harga, stok]
                );

                tampilPesan("Produk berhasil ditambahkan!");
            }

            resetForm();
            tampilkanProduk();

        } catch (error) {
            tampilPesan("Gagal menyimpan produk. Pastikan nama produk belum digunakan.");
            console.error(error);
        }
    }
);


// Mengambil data produk untuk diedit
function editProduk(id) {

    const hasil = query(
        "SELECT * FROM produk WHERE id = ?",
        [id]
    );

    if (hasil.length === 0) return;

    const produk = hasil[0];

    document.getElementById("produkId").value =
        produk.id;

    document.getElementById("nama").value =
        produk.nama;

    document.getElementById("kategori").value =
        produk.kategori;

    document.getElementById("harga").value =
        produk.harga;

    document.getElementById("stok").value =
        produk.stok;

    document.getElementById("btnSimpan").textContent =
        "Simpan Perubahan";

    document.getElementById("btnBatal").hidden =
        false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Menghapus produk
async function hapusProduk(id) {
    const konfirmasi = await tampilKonfirmasi(
        "Apakah kamu yakin ingin menghapus produk ini?"
    );

    if (!konfirmasi) return;

    try {
        execute(
            "DELETE FROM produk WHERE id = ?",
            [id]
        );

        keranjang = keranjang.filter(
            item => item.produk_id !== id
        );

        tampilkanProduk();
        tampilkanKeranjang();

        tampilPesan("Produk berhasil dihapus!");

    } catch (error) {
        tampilPesan(
            "Produk tidak dapat dihapus karena sudah digunakan dalam transaksi."
        );

        console.error(error);
    }
}

// Mengembalikan form ke kondisi awal
function resetForm() {
    document.getElementById("formProduk").reset();
    document.getElementById("produkId").value = "";

    document.getElementById("btnSimpan").textContent =
        "Tambah Produk";

    document.getElementById("btnBatal").hidden = true;
}

document.getElementById("btnBatal").addEventListener(
    "click",
    resetForm
);


// =============================
// TRANSAKSI KASIR
// =============================

// Menampilkan pilihan produk
function tampilkanPilihanProduk() {

    const produk = query(
        "SELECT * FROM produk WHERE stok > 0 ORDER BY nama"
    );

    const select =
        document.getElementById("pilihProduk");

    select.innerHTML = `
        <option value="">
            -- Pilih Produk --
        </option>
    `;

    produk.forEach(item => {

        select.innerHTML += `
            <option value="${item.id}">

                [${escapeHTML(item.kategori)}]
                ${escapeHTML(item.nama)}

                - ${formatRupiah(item.harga)}

                (Stok: ${item.stok})

            </option>
        `;
    });
}


// Menambahkan produk ke keranjang
document.getElementById("btnTambahKeranjang").addEventListener(
    "click",
    function() {
        const id = Number(
            document.getElementById("pilihProduk").value
        );

        const jumlah = Number(
            document.getElementById("jumlah").value
        );

        if (!id || !Number.isInteger(jumlah) || jumlah <= 0) {
            tampilPesan("Pilih produk dan masukkan jumlah yang benar!");
            return;
        }

        const hasil = query(
            "SELECT * FROM produk WHERE id = ?",
            [id]
        );

        if (hasil.length === 0) {
            tampilPesan("Produk tidak ditemukan!");
            return;
        }

        const produk = hasil[0];

        const itemLama = keranjang.find(
            item => item.produk_id === id
        );

        const jumlahDiKeranjang = itemLama
            ? itemLama.jumlah
            : 0;

        if (jumlahDiKeranjang + jumlah > produk.stok) {
            tampilPesan("Jumlah melebihi stok produk yang tersedia!");
            return;
        }

        if (itemLama) {
            itemLama.jumlah += jumlah;
        } else {
            keranjang.push({
                produk_id: produk.id,
                nama: produk.nama,
                harga: produk.harga,
                jumlah: jumlah
            });
        }

        document.getElementById("jumlah").value = 1;

        tampilkanKeranjang();
    }
);


// Menampilkan isi keranjang
function tampilkanKeranjang() {
    const tabel = document.getElementById("tabelKeranjang");

    tabel.innerHTML = "";

    if (keranjang.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="6">Keranjang masih kosong.</td>
            </tr>
        `;
    }

    keranjang.forEach((item, index) => {
        const subtotal = item.harga * item.jumlah;

        tabel.innerHTML += `
            <tr>
                <td>${escapeHTML(item.nama)}</td>
                <td>${formatRupiah(item.harga)}</td>
                <td>${item.jumlah}</td>
                <td>${formatRupiah(subtotal)}</td>
                <td>
                    <button class="btn-hapus"
                        onclick="hapusKeranjang(${index})">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    hitungTotal();
}


// Menghapus produk dari keranjang
function hapusKeranjang(index) {
    keranjang.splice(index, 1);
    tampilkanKeranjang();
}


// Menghitung total pembayaran
function hitungTotal() {

    const total =
        Kasir.hitungTotal(keranjang);

    document.getElementById("total").textContent =
        formatRupiah(total);

    hitungKembalian();

    return total;
}


// Menghitung kembalian
function hitungKembalian() {
    const total = Kasir.hitungTotal(keranjang);

    const bayar = Number(
        document.getElementById("bayar").value
    ) || 0;

    const kembalian = total === 0 ? 0 : Kasir.hitungKembalian(total, bayar);

    document.getElementById("kembalian").textContent =
        formatRupiah(kembalian);

    const status = document.getElementById("statusPembayaran");

    if (total === 0) {
        status.textContent = "";
    } else if (bayar < total) {
        status.textContent = "Uang pembayaran belum mencukupi.";
        status.style.color = "red";
    } else {
        status.textContent = "Pembayaran mencukupi.";
        status.style.color = "green";
    }
}


// =============================
// SIMPAN TRANSAKSI KE DATABASE
// =============================

document.getElementById("btnBayar").addEventListener(
    "click",
    function() {
        if (keranjang.length === 0) {
            tampilPesan("Keranjang masih kosong!");
            return;
        }

        const total = hitungTotal();

        const bayar = Number(
            document.getElementById("bayar").value
        );

        if (!Number.isSafeInteger(bayar) || bayar < total) {
            tampilPesan("Uang pembayaran belum mencukupi!");
            return;
        }

        const kembalian = bayar - total;

        try {
            // Memulai transaksi database
            db.run("BEGIN TRANSACTION");

            // Memastikan stok masih mencukupi
            for (const item of keranjang) {
                const hasil = query(
                    "SELECT stok FROM produk WHERE id = ?",
                    [item.produk_id]
                );

                if (
                    hasil.length === 0 ||
                    hasil[0].stok < item.jumlah
                ) {
                    throw new Error(
                        `Stok produk ${item.nama} tidak mencukupi.`
                    );
                }
            }

            // Menyimpan data transaksi
            db.run(
                `INSERT INTO transaksi (total, bayar, kembalian)
                 VALUES (?, ?, ?)`,
                [total, bayar, kembalian]
            );

            // Mengambil ID transaksi yang baru dibuat
            const hasilId = query(
                "SELECT last_insert_rowid() AS id"
            );

            const transaksiId = hasilId[0].id;

            // Menyimpan detail transaksi dan mengurangi stok
            for (const item of keranjang) {
                const subtotal = item.harga * item.jumlah;

                db.run(
                    `INSERT INTO detail_transaksi
                     (transaksi_id, produk_id, jumlah, subtotal)
                     VALUES (?, ?, ?, ?)`,
                    [
                        transaksiId,
                        item.produk_id,
                        item.jumlah,
                        subtotal
                    ]
                );

                db.run(
                    `UPDATE produk
                     SET stok = stok - ?
                     WHERE id = ?`,
                    [item.jumlah, item.produk_id]
                );
            }

            // Menyelesaikan transaksi database
            db.run("COMMIT");
            saveDB();

            tampilPesan(
                "Transaksi berhasil!\n" +
                "Total: " + formatRupiah(total) + "\n" +
                "Bayar: " + formatRupiah(bayar) + "\n" +
                "Kembalian: " + formatRupiah(kembalian)
            );

            // Mengosongkan keranjang dan pembayaran
            keranjang = [];

            document.getElementById("bayar").value = "";
            document.getElementById("jumlah").value = 1;

            tampilkanKeranjang();
            tampilkanProduk();

        } catch (error) {
            // Membatalkan perubahan jika terjadi kesalahan
            try {
                db.run("ROLLBACK");
                saveDB();
            } catch (rollbackError) {
                console.error(rollbackError);
            }

            tampilPesan("Transaksi gagal: " + error.message);
            console.error(error);
        }
    }
);


// =============================
// MENJALANKAN APLIKASI
// =============================

async function mulaiAplikasi() {
    const tabelProduk = document.getElementById("tabelProduk");

    try {
        // Menunggu database selesai diinisialisasi
        await initDB();

        // Memastikan data awal tersedia
        pastikanDataAwal();

        // Memeriksa data produk di database
        const dataProduk = query(
            "SELECT * FROM produk ORDER BY id DESC"
        );

        console.log(
            "Data produk dalam database:",
            dataProduk
        );

        // Menampilkan data produk ke UI
        tampilkanProduk();
        tampilkanKeranjang();

    } catch (error) {
        tabelProduk.innerHTML = `
            <tr>
                <td colspan="6">Gagal memuat data produk.</td>
            </tr>
        `;

        tampilPesan(
            "Database gagal dijalankan. Periksa koneksi internet dan file db.js."
        );

        console.error(
            "Kesalahan inisialisasi database:",
            error
        );
    }
}

// Hanya angka 0-9 pada kolom angka, dengan batas jumlah digit
function batasiInputAngka(id, maksDigit) {
    const input = document.getElementById(id);

    if (!input) return;

    // Blok huruf e, E, +, -, titik, dan koma saat mengetik
    input.addEventListener("keydown", function(e) {
        if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
            e.preventDefault();
        }
    });

    // Blok tempel (paste) teks yang bukan angka
    input.addEventListener("paste", function(e) {
        const teks = (e.clipboardData || window.clipboardData).getData("text");

        if (!/^\d+$/.test(teks)) {
            e.preventDefault();
        }
    });

    // Hilangkan nol di depan dan potong angka yang melebihi batas digit
    input.addEventListener("input", function() {
        let nilai = input.value.replace(/^0+(?=\d)/, "");

        if (nilai.length > maksDigit) {
            nilai = nilai.slice(0, maksDigit);
        }

        if (nilai !== input.value) {
            input.value = nilai;
        }
    });
}

batasiInputAngka("harga", 10);
batasiInputAngka("stok", 13);
batasiInputAngka("jumlah", 13);
batasiInputAngka("bayar", 10);

// Kembalian dihitung otomatis saat uang pembayaran diketik
document.getElementById("bayar").addEventListener("input", hitungKembalian);

// Menjalankan aplikasi
mulaiAplikasi();
