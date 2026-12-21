const { Op } = require('sequelize');
const { Category, Product } = require('../models');

const getAllCategories = async (req, res) => {
  try {
    const { search } = req.query;
    const whereClause = {};

    if (search) {
      whereClause.name = { [Op.iLike]: `%${search.trim()}%` };
    }

    const categories = await Category.findAll({
      where: whereClause,
      order: [['id', 'ASC']],
    });

    return res.status(200).json({
      status: 'success',
      total: categories.length,
      data: categories,
    });
  } catch (err) {
    console.error('Get categories error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        {
          model: Product,
          as: 'products',
          attributes: ['id', 'name', 'price', 'stock'],
        },
      ],
    });

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Kategori tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: category,
    });
  } catch (err) {
    console.error('Get category by id error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Nama kategori wajib diisi',
      });
    }

    const existing = await Category.findOne({
      where: { name: { [Op.iLike]: name.trim() } },
    });

    if (existing) {
      return res.status(409).json({
        status: 'error',
        message: 'Nama kategori sudah ada',
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description ? description.trim() : null,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Kategori berhasil ditambahkan',
      data: category,
    });
  } catch (err) {
    console.error('Create category error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body || {};
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Kategori tidak ditemukan',
      });
    }

    if (name && name.trim()) {
      const duplicate = await Category.findOne({
        where: {
          name: { [Op.iLike]: name.trim() },
          id: { [Op.ne]: category.id },
        },
      });

      if (duplicate) {
        return res.status(409).json({
          status: 'error',
          message: 'Nama kategori sudah dipakai kategori lain',
        });
      }
      category.name = name.trim();
    }

    if (description !== undefined) {
      category.description = description ? description.trim() : null;
    }

    await category.save();

    return res.status(200).json({
      status: 'success',
      message: 'Kategori berhasil diperbarui',
      data: category,
    });
  } catch (err) {
    console.error('Update category error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Kategori tidak ditemukan',
      });
    }

    const productCount = await Product.count({
      where: { category_id: category.id },
    });

    if (productCount > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Kategori tidak bisa dihapus karena masih digunakan oleh produk',
      });
    }

    await category.destroy();

    return res.status(200).json({
      status: 'success',
      message: 'Kategori berhasil dihapus',
    });
  } catch (err) {
    console.error('Delete category error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};