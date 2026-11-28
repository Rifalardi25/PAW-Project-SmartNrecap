import { describe, it, expect, vi, beforeEach } from 'vitest';
const request = require('supertest');
const { Produk } = require('../../models');
const { sampleProduks, payloadValidGrosir, payloadInvalidSatuan } = require('../fixtures/produks');
const app = require('../../app');

describe('Integration Test: Rute Web & CRUD Produk', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('GET / merender halaman dasbor utama dengan data transaksi dari database', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);

    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/html/);
    expect(response.text).toContain('Smart Telurecap');
  });

  it('GET /rekap?periode=semua menampilkan halaman rekap transaksi', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);

    const response = await request(app).get('/rekap?periode=semua');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Stok awal gudang');
  });

  it('POST /produk/tambah berhasil menyimpan transaksi valid dan redirect ke /rekap', async () => {
    const createSpy = vi.spyOn(Produk, 'create').mockResolvedValue({
      id: 5,
      ...payloadValidGrosir
    });

    const response = await request(app)
      .post('/produk/tambah')
      .send(payloadValidGrosir);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/rekap');
    expect(createSpy).toHaveBeenCalledWith({
      tipe: 'Grosir',
      satuan: 'tong',
      jumlah: 2,
      keterangan: 'Transaksi pengujian'
    });
  });

  it('POST /produk/tambah menolak input jika tipe dan satuan tidak sesuai aturan', async () => {
    const createSpy = vi.spyOn(Produk, 'create');

    const response = await request(app)
      .post('/produk/tambah')
      .send(payloadInvalidSatuan);

    expect(response.status).toBe(200);
    expect(response.text).toContain('Tipe Terjual Eceran wajib menggunakan satuan Kilo.');
    expect(createSpy).not.toHaveBeenCalled();
  });

  it('GET /produk/edit/:id menampilkan halaman edit untuk transaksi yang ditemukan', async () => {
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(sampleProduks[1]);

    const response = await request(app).get('/produk/edit/2');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Dicatat via Chat AI');
  });

  it('POST /produk/edit/:id memperbarui data transaksi dan redirect ke /rekap', async () => {
    const mockRecord = {
      ...sampleProduks[1],
      update: vi.fn().mockResolvedValue(true)
    };
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(mockRecord);

    const response = await request(app)
      .post('/produk/edit/2')
      .send(payloadValidGrosir);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/rekap');
    expect(mockRecord.update).toHaveBeenCalledTimes(1);
  });

  it('POST /produk/hapus/:id menghapus transaksi dan redirect ke /rekap', async () => {
    const mockRecord = {
      ...sampleProduks[1],
      destroy: vi.fn().mockResolvedValue(true)
    };
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(mockRecord);

    const response = await request(app).post('/produk/hapus/2');

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/rekap');
    expect(mockRecord.destroy).toHaveBeenCalledTimes(1);
  });
});