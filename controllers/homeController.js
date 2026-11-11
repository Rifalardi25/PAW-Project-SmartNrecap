const { Produk } = require('../models');

const getHomePage = async (req, res) => {
    try {

        const produks = await Produk.findAll({ order: [['id', 'ASC']] });
        
        res.render('index', { 
            title: 'Smart Telurecap', 
            produks 
        });
    } catch (error) {
        console.error("Gagal memuat data inventaris:", error);
        res.status(500).send("Terjadi kesalahan pada server");
    }
};

const storeProduk = async (req, res) => {
try {
        const { tipe, satuan, jumlah, keterangan } = req.body;
        
        const tipeTong = ['Stok Masuk', 'Grosir', 'Buka Eceran'];
        const tipeKilo = ['Terjual Eceran'];

        if (tipeTong.includes(tipe) && satuan.toLowerCase() !== 'tong') {
            return res.send(`
                <script>
                    alert('Gagal! Tipe produk "${tipe}" wajib menggunakan satuan Tong.');
                    window.location.href = '/';
                </script>
            `);
        }

        if (tipeKilo.includes(tipe) && satuan.toLowerCase() !== 'kilo') {
            return res.send(`
                <script>
                    alert('Gagal! Tipe produk "${tipe}" wajib menggunakan satuan Kilo.');
                    window.location.href = '/';
                </script>
            `);
        }

        await Produk.create({
            tipe,
            satuan,
            jumlah: parseInt(jumlah, 10),
            keterangan
        });
        
        res.redirect('/');
    } catch (error) {
        console.error("Gagal menyimpan produk:", error);
        res.status(400).send("Gagal menyimpan data produk");
    }
};

const getEditPage = async (req, res) => {
    try {
        const { id } = req.params;
        const produk = await Produk.findByPk(id);
        if (!produk) return res.status(404).send("Data transaksi tidak ditemukan");
        
        res.render('edit', { title: 'Edit Transaksi', produk });
    } catch (error) {
        console.error("Gagal memuat halaman edit:", error);
        res.status(500).send("Terjadi kesalahan server");
    }
};

const updateProduk = async (req, res) => {
try {
        const { id } = req.params;
        const { tipe, satuan, jumlah, keterangan } = req.body;

        const tipeTong = ['Stok Masuk', 'Grosir', 'Buka Eceran'];
        const tipeKilo = ['Terjual Eceran'];

        if (tipeTong.includes(tipe) && satuan.toLowerCase() !== 'tong') {
            return res.send(`
                <script>
                    alert('Gagal! Tipe produk "${tipe}" wajib menggunakan satuan Tong.');
                    window.location.href = '/';
                </script>
            `);
        }

        if (tipeKilo.includes(tipe) && satuan.toLowerCase() !== 'kilo') {
            return res.send(`
                <script>
                    alert('Gagal! Tipe produk "${tipe}" wajib menggunakan satuan Kilo.');
                    window.location.href = '/';
                </script>
            `);
        }

        await Produk.update(
            { tipe, satuan, jumlah: parseInt(jumlah, 10), keterangan },
            { where: { id } }
        );
        res.redirect('/');
    } catch (error) {
        console.error("Gagal memperbarui produk:", error);
        res.status(400).send("Gagal memperbarui data transaksi");
    }
};

const deleteProduk = async (req, res) => {
    try {
        const { id } = req.params;
        await Produk.destroy({ where: { id } });
        res.redirect('/');
    } catch (error) {
        console.error("Gagal menghapus produk:", error);
        res.status(500).send("Gagal menghapus data transaksi");
    }
};

module.exports = {
    getHomePage,
    storeProduk,
    getEditPage,
    updateProduk,
    deleteProduk
};