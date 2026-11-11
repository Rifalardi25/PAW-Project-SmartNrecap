const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

router.get('/', homeController.getHomePage);
router.post('/produk/tambah', homeController.storeProduk);

router.get('/produk/edit/:id', homeController.getEditPage);
router.post('/produk/edit/:id', homeController.updateProduk);
router.post('/produk/hapus/:id', homeController.deleteProduk);

module.exports = router;