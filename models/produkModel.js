// File: models/produkModel.js

const dataInventaris = [
    // Entitas Sisa Stok
    { id: 1, tipe: "stok", satuan: "Tong", jumlah: 120, keterangan: "Sisa Stok Utama Gudang" },
    
    // Entitas Rekap Penjualan Harian
    { id: 2, tipe: "penjualan", satuan: "Tong", jumlah: 4, keterangan: "Laku Grosir Hari Ini" },
    { id: 3, tipe: "penjualan", satuan: "Kilo", jumlah: 15, keterangan: "Laku Eceran Hari Ini" }
];

module.exports = dataInventaris;