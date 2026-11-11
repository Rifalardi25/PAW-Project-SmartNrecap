'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Produks', [
      {
        tipe: 'Stok Utama',
        satuan: 'tong',
        jumlah: 15,
        keterangan: 'Stok gudang awal',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        tipe: 'Eceran',
        satuan: 'kilo',
        jumlah: 5,
        keterangan: 'Sisa telur eceran di etalase',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Produks', null, {});
  }
};