const produkModel = require('../models/produkModel');

const index = (req, res) => {
    res.render('index', { 
        title: "Dasbor Utama - Smart Telurecap",
        produk: produkModel 
    });
};


const riwayat = (req, res) => {
    res.send("Halaman Riwayat Obrolan AI (Sedang dalam pengembangan)");
};

const rekap = (req, res) => {
    res.send("Halaman Rekap Transaksi (Sedang dalam pengembangan)");
};

module.exports = {
    index,
    riwayat,
    rekap
};