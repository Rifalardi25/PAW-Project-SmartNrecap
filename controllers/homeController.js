const { Produk } = require('../models');

const validasiKesesuaianSatuan = (tipe, satuan) => {
    const tipeLower = tipe.toLowerCase();
    const satuanLower = satuan.toLowerCase();

    if (['stok masuk', 'grosir', 'buka eceran'].includes(tipeLower) && satuanLower !== 'tong') {
        return 'Tipe Stok Masuk, Grosir, dan Buka Eceran wajib menggunakan satuan Tong.';
    }
    if (tipeLower === 'terjual eceran' && satuanLower !== 'kilo') {
        return 'Tipe Terjual Eceran wajib menggunakan satuan Kilo.';
    }
    return null;
};

// GET / : Halaman Utama Split-Screen Dasbor + Asisten AI
const renderDashboard = async (req, res) => {
    try {
        const produks = await Produk.findAll({ order: [['id', 'ASC']] });
        return res.render('index', { produks });
    } catch (error) {
        console.error('Gagal memuat dasbor:', error);
        return res.status(500).send('Terjadi kesalahan saat memuat dasbor.');
    }
};

// GET /rekap : Halaman Rekap Periode & Input CRUD Manual
const renderRekapPage = async (req, res) => {
    try {
        const periode = ['harian', 'mingguan', 'bulanan', 'semua'].includes(req.query.periode)
            ? req.query.periode
            : 'harian';

        const produks = await Produk.findAll({ order: [['id', 'DESC']] });
        const sekarang = new Date();

        const awalHariIni = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
        const batasMingguan = new Date(awalHariIni);
        batasMingguan.setDate(awalHariIni.getDate() - 6);

        const produksTampil = produks.filter((p) => {
            const tgl = new Date(p.createdAt);

            if (periode === 'harian') {
                return (
                    tgl.getFullYear() === sekarang.getFullYear() &&
                    tgl.getMonth() === sekarang.getMonth() &&
                    tgl.getDate() === sekarang.getDate()
                );
            }

            if (periode === 'mingguan') {
                return tgl >= batasMingguan;
            }

            if (periode === 'bulanan') {
                return (
                    tgl.getFullYear() === sekarang.getFullYear() &&
                    tgl.getMonth() === sekarang.getMonth()
                );
            }

            return true;
        });

        return res.render('rekap', { produks, produksTampil, periode });
    } catch (error) {
        console.error('Gagal memuat halaman rekap:', error);
        return res.status(500).send('Terjadi kesalahan saat memuat halaman rekap transaksi.');
    }
};

// POST /produk/tambah
const tambahProduk = async (req, res) => {
    try {
        const { tipe, satuan, jumlah, keterangan } = req.body;
        const errorSatuan = validasiKesesuaianSatuan(tipe, satuan);

        if (errorSatuan) {
            return res.send(`<script>alert('${errorSatuan}'); window.location.href='/rekap';</script>`);
        }

        await Produk.create({
            tipe,
            satuan: satuan.toLowerCase(),
            jumlah: Number(jumlah),
            keterangan
        });

        return res.redirect('/rekap');
    } catch (error) {
        console.error('Gagal menambah transaksi:', error);
        return res.status(500).send('Gagal menyimpan data transaksi.');
    }
};

// GET /produk/edit/:id
const renderEditPage = async (req, res) => {
    try {
        const produk = await Produk.findByPk(req.params.id);
        if (!produk) {
            return res.redirect('/rekap');
        }
        return res.render('edit', {
            title: 'Edit Transaksi - Smart Telurecap',
            produk
        });
    } catch (error) {
        console.error('Gagal membuka halaman edit:', error);
        return res.status(500).send('Gagal memuat halaman edit.');
    }
};

// POST /produk/edit/:id
const updateProduk = async (req, res) => {
    try {
        const { tipe, satuan, jumlah, keterangan } = req.body;
        const errorSatuan = validasiKesesuaianSatuan(tipe, satuan);

        if (errorSatuan) {
            return res.send(`<script>alert('${errorSatuan}'); window.location.href='/produk/edit/${req.params.id}';</script>`);
        }

        const produk = await Produk.findByPk(req.params.id);
        if (produk) {
            await produk.update({
                tipe,
                satuan: satuan.toLowerCase(),
                jumlah: Number(jumlah),
                keterangan
            });
        }

        return res.redirect('/rekap');
    } catch (error) {
        console.error('Gagal memperbarui transaksi:', error);
        return res.status(500).send('Gagal memperbarui data transaksi.');
    }
};

// POST /produk/hapus/:id
const hapusProduk = async (req, res) => {
    try {
        const produk = await Produk.findByPk(req.params.id);
        if (produk) {
            await produk.destroy();
        }
        return res.redirect('/rekap');
    } catch (error) {
        console.error('Gagal menghapus transaksi:', error);
        return res.status(500).send('Gagal menghapus data transaksi.');
    }
};

module.exports = {
    renderDashboard,
    renderRekapPage,
    tambahProduk,
    renderEditPage,
    updateProduk,
    hapusProduk
};