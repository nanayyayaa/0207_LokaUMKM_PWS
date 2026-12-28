const { Op } = require('sequelize');
const { Product, Category } = require('../models');

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(angka);
};

const STOP_WORDS = new Set([
  'ada', 'apa', 'aja', 'saja', 'yang', 'di', 'ke', 'dari', 'berapa', 'harga',
  'stok', 'stock', 'info', 'tolong', 'cari', 'carikan', 'mau', 'beli', 'dong',
  'kak', 'min', 'admin', 'bot', 'lokaumkm', 'produk', 'barang', 'menu', 'saya',
  'aku', 'kamu', 'ini', 'itu', 'ya', 'yah', 'kah', 'gak', 'nggak', 'tidak',
  'punya', 'jual', 'lihat', 'tampilkan', 'daftar', 'list', 'cek', 'dong',
]);

const extractKeywords = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
};

const handleChat = async (req, res) => {
  try {
    const { message } = req.body || {};

    if (!message || !message.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Pesan tidak boleh kosong',
      });
    }

    const rawText = message.trim();
    const text = rawText.toLowerCase();

    // 1. Sapaan
    if (/^(halo|hai|hi|hello|p|assalamualaikum|selamat\s+(pagi|siang|sore|malam))/.test(text)) {
      return res.status(200).json({
        status: 'success',
        data: {
          intent: 'greeting',
          reply:
            'Halo! Selamat datang di Asisten Virtual LokaUMKM. Saya bisa membantu cek daftar produk, kategori, harga, stok tersedia, hingga cara pemesanan. Mau tanya apa hari ini?',
          suggestions: [
            'Lihat semua produk',
            'Daftar kategori',
            'Produk termurah',
            'Cek stok produk',
            'Cara pesan',
          ],
          items: [],
        },
      });
    }

    // 2. Bantuan / fitur
    if (/(bantuan|help|fitur|bisa apa|panduan)/.test(text)) {
      return res.status(200).json({
        status: 'success',
        data: {
          intent: 'help',
          reply:
            'Berikut hal yang bisa saya bantu:\n1. Melihat daftar kategori & seluruh produk UMKM\n2. Mencari produk tertentu (contoh: "keripik pisang" atau "wedang uwuh")\n3. Cek stok dan rekomendasi produk termurah/termahal\n4. Informasi cara melakukan transaksi pesanan',
          suggestions: [
            'Lihat semua produk',
            'Daftar kategori',
            'Keripik pisang',
            'Cara pesan',
          ],
          items: [],
        },
      });
    }

    // 3. Cara pesan / order
    if (/(cara\s*(pesan|order|beli)|pesan|order|transaksi|bayar)/.test(text)) {
      return res.status(200).json({
        status: 'success',
        data: {
          intent: 'order_guide',
          reply:
            'Untuk melakukan pemesanan di LokaUMKM:\n1. Pilih produk dan pastikan stok tersedia.\n2. Kasir/Admin login untuk mendapatkan token autentikasi.\n3. Buat pesanan melalui endpoint POST /api/orders dengan nama pelanggan dan daftar item.\n4. Total harga dihitung otomatis dan stok produk langsung terpotong oleh sistem.',
          suggestions: ['Lihat semua produk', 'Cek stok produk', 'Daftar kategori'],
          items: [],
        },
      });
    }

    // 4. Daftar kategori
    if (/(kategori|jenis)/.test(text)) {
      const categories = await Category.findAll({ order: [['id', 'ASC']] });

      if (categories.length === 0) {
        return res.status(200).json({
          status: 'success',
          data: {
            intent: 'categories',
            reply: 'Saat ini belum ada kategori yang terdaftar di database LokaUMKM.',
            suggestions: ['Lihat semua produk', 'Bantuan'],
            items: [],
          },
        });
      }

      const listText = categories
        .map((c, idx) => `${idx + 1}. ${c.name}${c.description ? ` — ${c.description}` : ''}`)
        .join('\n');

      return res.status(200).json({
        status: 'success',
        data: {
          intent: 'categories',
          reply: `Saat ini tersedia ${categories.length} kategori di LokaUMKM:\n${listText}`,
          suggestions: ['Lihat semua produk', 'Produk termurah', 'Cara pesan'],
          items: [],
        },
      });
    }

    // 5. Produk termurah / termahal
    if (/(murah|termurah|hemat|mahal|termahal)/.test(text)) {
      const isExpensive = /(mahal|termahal)/.test(text);
      const products = await Product.findAll({
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
        order: [['price', isExpensive ? 'DESC' : 'ASC']],
        limit: 3,
      });

      if (products.length === 0) {
        return res.status(200).json({
          status: 'success',
          data: {
            intent: 'price_sort',
            reply: 'Belum ada data produk di database saat ini.',
            suggestions: ['Daftar kategori', 'Bantuan'],
            items: [],
          },
        });
      }

      const label = isExpensive ? 'termahal' : 'termurah';
      return res.status(200).json({
        status: 'success',
        data: {
          intent: 'price_sort',
          reply: `Ini rekomendasi produk ${label} di LokaUMKM:`,
          suggestions: ['Lihat semua produk', 'Cek stok produk', 'Cara pesan'],
          items: products.map((p) => ({
            id: p.id,
            name: p.name,
            price: p.price,
            price_formatted: formatRupiah(p.price),
            stock: p.stock,
            category: p.category ? p.category.name : '-',
          })),
        },
      });
    }

    // 6. Cari berdasarkan kata kunci spesifik produk dulu
    const keywords = extractKeywords(rawText);
    if (keywords.length > 0) {
      const matchedProducts = await Product.findAll({
        where: {
          [Op.or]: keywords.flatMap((kw) => [
            { name: { [Op.iLike]: `%${kw}%` } },
            { description: { [Op.iLike]: `%${kw}%` } },
          ]),
        },
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
        order: [['id', 'ASC']],
      });

      if (matchedProducts.length > 0) {
        return res.status(200).json({
          status: 'success',
          data: {
            intent: 'product_search',
            reply: `Ditemukan ${matchedProducts.length} produk yang cocok dengan "${rawText}":`,
            suggestions: ['Lihat semua produk', 'Produk termurah', 'Cara pesan'],
            items: matchedProducts.map((p) => ({
              id: p.id,
              name: p.name,
              price: p.price,
              price_formatted: formatRupiah(p.price),
              stock: p.stock,
              category: p.category ? p.category.name : '-',
            })),
          },
        });
      }
    }

    // 7. Daftar semua produk atau cek stok umum
    if (/(produk|menu|katalog|daftar|barang|jual|stok|stock|ready|tersedia|semua)/.test(text)) {
      const products = await Product.findAll({
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
        order: [['id', 'ASC']],
      });

      if (products.length === 0) {
        return res.status(200).json({
          status: 'success',
          data: {
            intent: 'all_products',
            reply: 'Saat ini belum ada produk yang tersedia di LokaUMKM.',
            suggestions: ['Daftar kategori', 'Bantuan'],
            items: [],
          },
        });
      }

      const isStockQuery = /(stok|stock|ready|tersedia)/.test(text);
      return res.status(200).json({
        status: 'success',
        data: {
          intent: isStockQuery ? 'stock_check' : 'all_products',
          reply: isStockQuery
            ? `Berikut informasi stok terbaru dari ${products.length} produk LokaUMKM:`
            : `Berikut ${products.length} produk yang tersedia di LokaUMKM:`,
          suggestions: ['Produk termurah', 'Daftar kategori', 'Cara pesan'],
          items: products.map((p) => ({
            id: p.id,
            name: p.name,
            price: p.price,
            price_formatted: formatRupiah(p.price),
            stock: p.stock,
            category: p.category ? p.category.name : '-',
          })),
        },
      });
    }

    // 8. Fallback jika tidak dipahami
    return res.status(200).json({
      status: 'success',
      data: {
        intent: 'fallback',
        reply: `Maaf, saya belum menemukan informasi untuk "${rawText}". Kamu bisa coba ketik nama produk (misalnya "keripik pisang"), atau pilih tombol bantuan di bawah ini.`,
        suggestions: [
          'Lihat semua produk',
          'Daftar kategori',
          'Produk termurah',
          'Cek stok produk',
          'Cara pesan',
        ],
        items: [],
      },
    });
  } catch (err) {
    console.error('Chatbot error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada layanan chatbot',
    });
  }
};

module.exports = { handleChat };