const { Produk } = require('../models');

// Status Check 
const getStatus = (req, res) => {
    res.json({
        status: "ok",
        aplikasi: "Smart Telurecap",
        uptimeDetik: Math.round(process.uptime()),
        waktuServer: new Date().toISOString(),
        keterangan: "API Smart Telurecap beroperasi normal"
    });
};

// READ: Mengambil seluruh data produk dari database
const getProduk = async (req, res) => {
    try {
        const produks = await Produk.findAll();
        res.json(produks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// READ BY ID: Mengambil detail satu produk berdasarkan ID
const getProdukById = async (req, res) => {
    try {
        const produk = await Produk.findByPk(req.params.id);
        if (!produk) {
            return res.status(404).json({ message: "Data produk tidak ditemukan" });
        }
        res.json(produk);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// CREATE: Menambahkan data baru ke database
const createProduk = async (req, res) => {
    try {
        const { tipe, satuan, jumlah, keterangan } = req.body;
        const produkBaru = await Produk.create({
            tipe,
            satuan,
            jumlah,
            keterangan
        });
        res.status(201).json({
            message: "Data produk berhasil ditambahkan",
            data: produkBaru
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// UPDATE: Memperbarui data berdasarkan ID
const updateProduk = async (req, res) => {
    try {
        const { tipe, satuan, jumlah, keterangan } = req.body;
        const produk = await Produk.findByPk(req.params.id);
        
        if (!produk) {
            return res.status(404).json({ message: "Data produk tidak ditemukan untuk diperbarui" });
        }

        await produk.update({
            tipe,
            satuan,
            jumlah,
            keterangan
        });

        res.json({
            message: "Data produk berhasil diperbarui",
            data: produk
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// DELETE: Menghapus data berdasarkan ID
const deleteProduk = async (req, res) => {
    try {
        const produk = await Produk.findByPk(req.params.id);
        
        if (!produk) {
            return res.status(404).json({ message: "Data produk tidak ditemukan untuk dihapus" });
        }

        await produk.destroy();
        res.json({ message: "Data produk berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getStatus,
    getProduk,
    getProdukById,
    createProduk,
    updateProduk,
    deleteProduk
};