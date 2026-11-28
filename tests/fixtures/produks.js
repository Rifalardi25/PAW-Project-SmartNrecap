const sampleProduks = [
  {
    id: 1,
    tipe: 'Stok Masuk',
    satuan: 'tong',
    jumlah: 10,
    keterangan: 'Stok awal gudang',
    createdAt: new Date('2026-11-28T08:00:00Z'),
    updatedAt: new Date('2026-11-28T08:00:00Z')
  },
  {
    id: 2,
    tipe: 'Grosir',
    satuan: 'tong',
    jumlah: 3,
    keterangan: 'Dicatat via Chat AI',
    createdAt: new Date('2026-11-28T09:15:00Z'),
    updatedAt: new Date('2026-11-28T09:15:00Z')
  },
  {
    id: 3,
    tipe: 'Buka Eceran',
    satuan: 'tong',
    jumlah: 1,
    keterangan: 'Buka 1 tong eceran',
    createdAt: new Date('2026-11-28T10:00:00Z'),
    updatedAt: new Date('2026-11-28T10:00:00Z')
  },
  {
    id: 4,
    tipe: 'Terjual Eceran',
    satuan: 'kilo',
    jumlah: 5,
    keterangan: 'Penjualan eceran pagi',
    createdAt: new Date('2026-11-28T11:30:00Z'),
    updatedAt: new Date('2026-11-28T11:30:00Z')
  }
];

const payloadValidGrosir = {
  tipe: 'Grosir',
  satuan: 'tong',
  jumlah: 2,
  keterangan: 'Transaksi pengujian'
};

const payloadInvalidSatuan = {
  tipe: 'Terjual Eceran',
  satuan: 'tong',
  jumlah: 5,
  keterangan: 'Satuan salah seharusnya kilo'
};

module.exports = {
  sampleProduks,
  payloadValidGrosir,
  payloadInvalidSatuan
};