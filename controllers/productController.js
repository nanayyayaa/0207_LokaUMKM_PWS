const { Op } = require('sequelize');
const { Product, Category, OrderItem } = require('../models');

const getAllProducts = async (req, res) => {
  try {
    const { search, category_id, min_price, max_price, page = 1, limit = 10 } = req.query;
    const whereClause = {};

    if (search && search.trim()) {
      whereClause.name = { [Op.iLike]: `%${search.trim()}%` };
    }

    if (category_id) {
      whereClause.category_id = Number(category_id);
    }

    if (min_price || max_price) {
      whereClause.price = {};
      if (min_price) whereClause.price[Op.gte] = Number(min_price);
      if (max_price) whereClause.price[Op.lte] = Number(max_price);
    }

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const offset = (currentPage - 1) * pageSize;

    const { count, rows } = await Product.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
      ],
      order: [['id', 'ASC']],
      limit: pageSize,
      offset,
    });

    return res.status(200).json({
      status: 'success',
      total: count,
      pagination: {
        page: currentPage,
        limit: pageSize,
        total_pages: Math.ceil(count / pageSize),
      },
      data: rows,
    });
  } catch (err) {
    console.error('Get products error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Produk tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: product,
    });
  } catch (err) {
    console.error('Get product by id error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, price, stock = 0, description, image_url, category_id } = req.body || {};

    if (!name || !name.trim() || price === undefined || !category_id) {
      return res.status(400).json({
        status: 'error',
        message: 'name, price, dan category_id wajib diisi',
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Harga produk harus berupa angka minimal 0',
      });
    }

    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Stok produk harus berupa angka minimal 0',
      });
    }

    const category = await Category.findByPk(category_id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Kategori tidak ditemukan',
      });
    }

    const product = await Product.create({
      name: name.trim(),
      price: parsedPrice,
      stock: parsedStock,
      description: description ? description.trim() : null,
      image_url: image_url ? image_url.trim() : null,
      category_id: category.id,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Produk berhasil ditambahkan',
      data: product,
    });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, price, stock, description, image_url, category_id } = req.body || {};
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Produk tidak ditemukan',
      });
    }

    if (category_id !== undefined) {
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(404).json({
          status: 'error',
          message: 'Kategori tidak ditemukan',
        });
      }
      product.category_id = category.id;
    }

    if (name !== undefined && name.trim()) {
      product.name = name.trim();
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Harga produk harus berupa angka minimal 0',
        });
      }
      product.price = parsedPrice;
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);
      if (Number.isNaN(parsedStock) || parsedStock < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Stok produk harus berupa angka minimal 0',
        });
      }
      product.stock = parsedStock;
    }

    if (description !== undefined) {
      product.description = description ? description.trim() : null;
    }

    if (image_url !== undefined) {
      product.image_url = image_url ? image_url.trim() : null;
    }

    await product.save();

    return res.status(200).json({
      status: 'success',
      message: 'Produk berhasil diperbarui',
      data: product,
    });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Produk tidak ditemukan',
      });
    }

    const usedInOrders = await OrderItem.count({
      where: { product_id: product.id },
    });

    if (usedInOrders > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Produk tidak bisa dihapus karena sudah tercatat dalam riwayat pesanan',
      });
    }

    await product.destroy();

    return res.status(200).json({
      status: 'success',
      message: 'Produk berhasil dihapus',
    });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};