import { describe, it, expect, vi, beforeEach } from 'vitest';
const genAI = require('../../../config/gemini');
const { Produk } = require('../../../models');
const { handleChat } = require('../../../controllers/chatController');
const { sampleProduks } = require('../../fixtures/produks');

describe('Unit Test: chatController', () => {
  const buatMockRes = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('mengembalikan status 200 beserta balasan AI dan ringkasan stok saat berhasil', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          functionCalls: () => [],
          text: () => 'Halo! Sisa stok tong saat ini adalah 6 Tong.'
        }
      })
    });

    const req = { body: { message: 'Berapa sisa stok sekarang?' } };
    const res = buatMockRes();

    await handleChat(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        reply: 'Halo! Sisa stok tong saat ini adalah 6 Tong.',
        ringkasan: expect.objectContaining({
          totalStokMasuk: 10,
          sisaStokTong: 6
        })
      }
    });
  });

  it('mengembalikan status 502 jika layanan AI gagal memproses permintaan', async () => {
    vi.spyOn(Produk, 'findAll').mockResolvedValue(sampleProduks);
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('API Timeout'))
    });

    const req = { body: { message: 'Catat grosir 2 tong' } };
    const res = buatMockRes();

    await handleChat(req, res);

    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Layanan AI sedang tidak tersedia atau gagal memproses permintaan. Silakan coba beberapa saat lagi.'
    });
  });
});