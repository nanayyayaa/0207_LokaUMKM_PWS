require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, Category, Product } = require('../models');

async function seed() {
  try {
    await sequelize.authenticate();

    const adminPassword = await bcrypt.hash('admin123', 10);
    const kasirPassword = await bcrypt.hash('kasir123', 10);

    await User.findOrCreate({
      where: { email: 'admin@lokaumkm.id' },
      defaults: {
        name: 'Admin LokaUMKM',
        email: 'admin@lokaumkm.id',
        password: adminPassword,
        role: 'admin',
      },
    });

    await User.findOrCreate({
      where: { email: 'kasir@lokaumkm.id' },
      defaults: {
        name: 'Kasir LokaUMKM',
        email: 'kasir@lokaumkm.id',
        password: kasirPassword,
        role: 'kasir',
      },
    });

    const [makanan] = await Category.findOrCreate({
      where: { name: 'Makanan Ringan' },
      defaults: {
        description: 'Aneka keripik dan camilan produksi UMKM lokal',
      },
    });

    const [minuman] = await Category.findOrCreate({
      where: { name: 'Minuman Tradisional' },
      defaults: {
        description: 'Minuman herbal dan seduhan khas nusantara',
      },
    });

    const sampleProducts = [
      {
        name: 'Keripik Pisang Cokelat',
        price: 18000,
        stock: 30,
        description: 'Keripik pisang renyah balut cokelat kemasan 200g',
        image_url: 'https://example.com/images/keripik-pisang.jpg',
        category_id: makanan.id,
      },
      {
        name: 'Keripik Tempe Gurih',
        price: 15000,
        stock: 40,
        description: 'Keripik tempe tipis renyah kemasan 150g',
        image_url: 'https://example.com/images/keripik-tempe.jpg',
        category_id: makanan.id,
      },
      {
        name: 'Wedang Uwuh Instan',
        price: 22000,
        stock: 25,
        description: 'Minuman rempah khas Yogyakarta isi 5 sachet',
        image_url: 'https://example.com/images/wedang-uwuh.jpg',
        category_id: minuman.id,
      },
    ];

    for (const item of sampleProducts) {
      await Product.findOrCreate({
        where: { name: item.name },
        defaults: item,
      });
    }

    console.log('Seed berhasil! Admin: admin@lokaumkm.id / admin123 | Kasir: kasir@lokaumkm.id / kasir123');
  } catch (err) {
    console.error('Seed gagal:', err);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seed();