const assert = require("assert");
const { tambahItem, hapusItem, hitungTotal, hitungKembalian } = require("../js/kasir_logic.js");

// Uji tambah item & gabung duplikat
let items = tambahItem([], "Roti", 5000, 2);
items = tambahItem(items, "roti", 5000, 1);
assert.strictEqual(items.length, 1);
assert.strictEqual(items[0].jumlah, 3);

// Uji total & kembalian
const total = hitungTotal(items);
assert.strictEqual(total, 15000);
assert.strictEqual(hitungKembalian(total, 20000), 5000);

// Uji hapus item
items = hapusItem(items, items[0].id);
assert.strictEqual(items.length, 0);

// Uji validasi input kosong/negatif
assert.throws(() => tambahItem([], "", 5000, 1));
assert.throws(() => tambahItem([], "Air", -100, 1));

console.log("Semua pengujian logika kasir berhasil!");