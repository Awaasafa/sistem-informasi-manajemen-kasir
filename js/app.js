function tambahItem(items, nama, harga, jumlah) {
  const namaBersih = String(nama || "").trim();
  const hargaNum = Number(harga);
  const jumlahNum = Number(jumlah);

  if (!namaBersih || Number.isNaN(hargaNum) || hargaNum <= 0 || Number.isNaN(jumlahNum) || jumlahNum <= 0) {
    throw new Error("Input barang, harga, dan jumlah harus valid.");
  }

  const indexAda = items.findIndex(
    (item) => item.nama.toLowerCase() === namaBersih.toLowerCase()
  );

  if (indexAda !== -1) {
    items[indexAda].jumlah += jumlahNum;
    return items;
  }

  return [
    ...items,
    {
      id: Date.now() + Math.random(),
      nama: namaBersih,
      harga: hargaNum,
      jumlah: jumlahNum,
    },
  ];
}

function hapusItem(items, id) {
  return items.filter((item) => item.id !== id);
}

function hitungTotal(items) {
  return items.reduce((acc, item) => acc + item.harga * item.jumlah, 0);
}

function hitungKembalian(total, bayar) {
  const bayarNum = Number(bayar) || 0;
  return bayarNum >= total ? bayarNum - total : 0;
}

if (typeof document !== "undefined") {
  let keranjang = [];

  const form = document.getElementById("form-item");
  const tbody = document.getElementById("daftar-item");
  const totalEl = document.getElementById("total-belanja");
  const bayarInput = document.getElementById("uang-bayar");
  const kembalianEl = document.getElementById("kembalian");

  function render() {
    tbody.innerHTML = "";
    keranjang.forEach((item) => {
      const tr = document.createElement("tr");
      const subtotal = item.harga * item.jumlah;
      tr.innerHTML = `
        <td>${item.nama}</td>
        <td>Rp ${item.harga.toLocaleString("id-ID")}</td>
        <td>${item.jumlah}</td>
        <td>Rp ${subtotal.toLocaleString("id-ID")}</td>
        <td><button type="button" class="hapus" data-id="${item.id}">Hapus</button></td>
      `;
      tbody.appendChild(tr);
    });

    const total = hitungTotal(keranjang);
    totalEl.textContent = `Rp ${total.toLocaleString("id-ID")}`;
    const kembali = hitungKembalian(total, bayarInput.value);
    kembalianEl.textContent = `Rp ${kembali.toLocaleString("id-ID")}`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("nama-barang").value;
    const harga = document.getElementById("harga-barang").value;
    const jumlah = document.getElementById("jumlah-barang").value;

    try {
      keranjang = tambahItem(keranjang, nama, harga, jumlah);
      form.reset();
      document.getElementById("jumlah-barang").value = 1;
      render();
    } catch (err) {
      alert(err.message);
    }
  });

  tbody.addEventListener("click", (e) => {
    if (e.target.classList.contains("hapus")) {
      const id = Number(e.target.dataset.id);
      keranjang = hapusItem(keranjang, id);
      render();
    }
  });

  bayarInput.addEventListener("input", render);
  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { tambahItem, hapusItem, hitungTotal, hitungKembalian };
}