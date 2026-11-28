import { describe, it, expect, vi, beforeEach } from 'vitest';
const genAI = require('../../../config/gemini');
const { Produk } = require('../../../models');
const { generateChatReply } = require('../../../services/gemini.service');
const { sampleProduks } = require('../../fixtures/produks');

describe('Unit Test: gemini.service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('membersihkan karakter Markdown dari balasan AI dan menghitung ringkasan stok', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          functionCalls: () => [],
          text: () => '**Sisa stok** gudang *sekarang* adalah 6 Tong.'
        }
      })
    });

    const hasil = await generateChatReply('Cek stok');

    expect(hasil.reply).toBe('Sisa stok gudang sekarang adalah 6 Tong.');
    expect(hasil.ringkasan.sisaStokTong).toBe(6);
  });

  it('menjalankan Function Calling tambahTransaksi dan menyimpan data ke model Produk', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    const createSpy = vi.spyOn(Produk, 'create').mockResolvedValue({
      id: 5,
      tipe: 'Grosir',
      satuan: 'tong',
      jumlah: 2
    });

    const generateContentMock = vi
      .fn()
      .mockResolvedValueOnce({
        response: {
          functionCalls: () => [
            {
              name: 'tambahTransaksi',
              args: { tipe: 'Grosir', satuan: 'tong', jumlah: 2, keterangan: 'Pembeli pagi' }
            }
          ],
          candidates: [{ content: { role: 'model', parts: [] } }]
        }
      })
      .mockResolvedValueOnce({
        response: {
          text: () => 'Transaksi grosir 2 tong berhasil dicatat. Sisa stok sekarang 4 Tong.'
        }
      });

    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: generateContentMock
    });

    const hasil = await generateChatReply('Laku grosir 2 tong');

    expect(createSpy).toHaveBeenCalledWith({
      tipe: 'Grosir',
      satuan: 'tong',
      jumlah: 2,
      keterangan: 'Pembeli pagi'
    });
    expect(hasil.reply).toBe('Transaksi grosir 2 tong berhasil dicatat. Sisa stok sekarang 4 Tong.');
  });

  it('menjalankan Function Calling ubahTransaksi dan hapusTransaksi berdasarkan ID', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    const mockRecord = {
      id: 2,
      tipe: 'Grosir',
      satuan: 'tong',
      jumlah: 3,
      keterangan: 'Dicatat via Chat AI',
      update: vi.fn().mockResolvedValue(true),
      destroy: vi.fn().mockResolvedValue(true)
    };
    vi.spyOn(Produk, 'findByPk').mockResolvedValue(mockRecord);

    const generateContentMock = vi
      .fn()
      .mockResolvedValueOnce({
        response: {
          functionCalls: () => [
            { name: 'ubahTransaksi', args: { id: 2, jumlah: 4 } },
            { name: 'hapusTransaksi', args: { id: 2 } }
          ],
          candidates: [{ content: { role: 'model', parts: [] } }]
        }
      })
      .mockResolvedValueOnce({
        response: {
          text: () => 'Revisi dan penghapusan transaksi ID #2 selesai diproses.'
        }
      });

    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: generateContentMock
    });

    const hasil = await generateChatReply('Ubah ID 2 jadi 4 lalu hapus');

    expect(mockRecord.update).toHaveBeenCalledTimes(1);
    expect(mockRecord.destroy).toHaveBeenCalledTimes(1);
    expect(hasil.reply).toBe('Revisi dan penghapusan transaksi ID #2 selesai diproses.');
  });
});