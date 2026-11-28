import { describe, it, expect, vi, beforeEach } from 'vitest';
const { Produk } = require('../../../models');
const homeController = require('../../../controllers/homeController');
const { sampleProduks, payloadValidGrosir, payloadInvalidSatuan } = require('../../fixtures/produks');

describe('Unit Test: homeController', () => {
  const buatMockRes = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.send = vi.fn().mockReturnValue(res);
    res.render = vi.fn().mockReturnValue(res);
    res.redirect = vi.fn().mockReturnValue(res);
    return res;
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renderDashboard merender halaman index dengan daftar produk dari model', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    const req = {};
    const res = buatMockRes();

    await homeController.renderDashboard(req, res);

    expect(Produk.findAll).toHaveBeenCalledWith({ order: [['id', 'ASC']] });
    expect(res.render).toHaveBeenCalledWith('index', { produks: sampleProduks });
  });

  it('renderRekapPage menyaring data dan merender halaman rekap sesuai periode', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    const req = { query: { periode: 'semua' } };
    const res = buatMockRes();

    await homeController.renderRekapPage(req, res);

    expect(res.render).toHaveBeenCalledWith('rekap', {
      produks: sampleProduks,
      produksTampil: sampleProduks,
      periode: 'semua'
    });
  });

  it('tambahProduk menolak penyimpanan jika tipe dan satuan tidak sesuai aturan', async () => {
    const createSpy = vi.spyOn(Produk, 'create');
    const req = { body: payloadInvalidSatuan };
    const res = buatMockRes();

    await homeController.tambahProduk(req, res);

    expect(createSpy).not.toHaveBeenCalled();
    expect(res.send).toHaveBeenCalledWith(
      expect.stringContaining('Tipe Terjual Eceran wajib menggunakan satuan Kilo.')
    );
  });

  it('tambahProduk menyimpan transaksi valid dan mengarahkan ulang ke /rekap', async () => {
    vi.spyOn(Produk, 'create').mockResolvedValue({ id: 5, ...payloadValidGrosir });
    const req = { body: payloadValidGrosir };
    const res = buatMockRes();

    await homeController.tambahProduk(req, res);

    expect(Produk.create).toHaveBeenCalledWith({
      tipe: 'Grosir',
      satuan: 'tong',
      jumlah: 2,
      keterangan: 'Transaksi pengujian'
    });
    expect(res.redirect).toHaveBeenCalledWith('/rekap');
  });

  it('updateProduk memperbarui data transaksi yang ditemukan dan redirect ke /rekap', async () => {
    const mockRecord = { update: vi.fn().mockResolvedValue(true) };
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(mockRecord);
    const req = { params: { id: '2' }, body: payloadValidGrosir };
    const res = buatMockRes();

    await homeController.updateProduk(req, res);

    expect(Produk.findByPk).toHaveBeenCalledWith('2');
    expect(mockRecord.update).toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith('/rekap');
  });

  it('hapusProduk menghapus data transaksi berdasarkan ID dan redirect ke /rekap', async () => {
    const mockRecord = { destroy: vi.fn().mockResolvedValue(true) };
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(mockRecord);
    const req = { params: { id: '2' } };
    const res = buatMockRes();

    await homeController.hapusProduk(req, res);

    expect(Produk.findByPk).toHaveBeenCalledWith('2');
    expect(mockRecord.destroy).toHaveBeenCalledTimes(1);
    expect(res.redirect).toHaveBeenCalledWith('/rekap');
  });
});