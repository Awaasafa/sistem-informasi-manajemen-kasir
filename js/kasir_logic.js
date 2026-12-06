// Logika kasir murni (tanpa DOM / database) agar bisa dites di Node.js
// dan dipakai juga oleh browser lewat objek global "Kasir".
(function (root, factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.Kasir = api;
  }
})(typeof self !== "undefined" ? self : this, function () {
  let idTerakhir = 0;

  // Menambah item ke daftar. Nama yang sama (tanpa membedakan huruf besar/kecil)
  // digabung. Mengembalikan array baru.
  function tambahItem(items, nama, harga, jumlah) {
    const namaBersih = String(nama ?? "").trim();

    if (!namaBersih) {
      throw new Error("Nama produk tidak boleh kosong.");
    }
    if (!Number.isInteger(harga) || harga < 0) {
      throw new Error("Harga harus bilangan bulat dan tidak negatif.");
    }
    if (!Number.isInteger(jumlah) || jumlah <= 0) {
      throw new Error("Jumlah harus bilangan bulat lebih dari 0.");
    }

    const kunci = namaBersih.toLowerCase();
    const ada = items.some(i => i.nama.toLowerCase() === kunci);

    if (ada) {
      return items.map(i =>
        i.nama.toLowerCase() === kunci
          ? { ...i, jumlah: i.jumlah + jumlah }
          : i
      );
    }

    idTerakhir += 1;
    return [...items, { id: idTerakhir, nama: namaBersih, harga, jumlah }];
  }

  // Menghapus item berdasarkan id. Mengembalikan array baru.
  function hapusItem(items, id) {
    return items.filter(i => i.id !== id);
  }

  // Total = jumlah (harga x jumlah) seluruh item.
  function hitungTotal(items) {
    return items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);
  }

  // Kembalian tidak pernah negatif.
  function hitungKembalian(total, bayar) {
    return Math.max(0, (Number(bayar) || 0) - total);
  }

  return { tambahItem, hapusItem, hitungTotal, hitungKembalian };
});