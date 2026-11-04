const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

router.get('/', homeController.index);

router.get('/riwayat', homeController.riwayat);
router.get('/rekap', homeController.rekap);

module.exports = router;