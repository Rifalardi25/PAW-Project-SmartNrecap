const express = require('express');
const router = express.Router();
const {
    renderDashboard,
    renderRekapPage,
    tambahProduk,
    renderEditPage,
    updateProduk,
    hapusProduk
} = require('../controllers/homeController');

router.get('/', renderDashboard);
router.get('/rekap', renderRekapPage);
router.post('/produk/tambah', tambahProduk);
router.get('/produk/edit/:id', renderEditPage);
router.post('/produk/edit/:id', updateProduk);
router.post('/produk/hapus/:id', hapusProduk);

module.exports = router;