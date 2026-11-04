// File: controllers/apiController.js
const produkModel = require('../models/produkModel');

const getStatus = (req, res) => {
    res.json({
        status: "ok",
        aplikasi: "Smart Telurecap",
        uptimeDetik: Math.round(process.uptime()),
        waktuServer: new Date().toISOString(),
        keterangan: "API Smart Telurecap beroperasi normal"
    });
};

const getProduk = (req, res) => {
    res.json(produkModel); 
};

module.exports = {
    getStatus,
    getProduk
};