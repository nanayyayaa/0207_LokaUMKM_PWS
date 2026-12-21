const { Op } = require('sequelize');
const { sequelize, Order, OrderItem, Product, User } = require('../models');

const VALID_STATUSES = ['process', 'finish', 'cancelled'];

const getAllOrders = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const whereClause = {};

    if (req.user.role === 'kasir') {
      whereClause.user_id = req.user.id;
    }

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          status: 'error',
          message: 'Status tidak valid. Gunakan: process, finish, atau cancelled',
        });
      }
      whereClause.status = status;
    }

    if (search && search.trim()) {
      whereClause.customer_name = { [Op.iLike]: `%${search.trim()}%` };
    }

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const offset = (currentPage - 1) * pageSize;

    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'cashier',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'price'],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset,
      distinct: true,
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
    console.error('Get orders error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'ID pesanan tidak valid',
      });
    }

    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: User,
          as: 'cashier',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'price'],
            },
          ],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Pesanan tidak ditemukan',
      });
    }

    if (req.user.role === 'kasir' && order.user_id !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak, pesanan ini bukan milik akun kamu',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: order,
    });
  } catch (err) {
    console.error('Get order by id error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const createOrder = async (req, res) => {
  const { customer_name, items } = req.body || {};

  if (!customer_name || !customer_name.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'customer_name wajib diisi',
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'items wajib berupa array dan minimal berisi 1 produk',
    });
  }

  const itemMap = new Map();
  for (const item of items) {
    const productId = Number(item?.product_id);
    const quantity = Number(item?.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Setiap item wajib memiliki product_id berupa angka bulat positif',
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Setiap item wajib memiliki quantity minimal 1',
      });
    }

    itemMap.set(productId, (itemMap.get(productId) || 0) + quantity);
  }

  const t = await sequelize.transaction();
  try {
    let totalPrice = 0;
    const orderItemsData = [];

    for (const [productId, quantity] of itemMap.entries()) {
      const product = await Product.findByPk(productId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!product) {
        await t.rollback();
        return res.status(404).json({
          status: 'error',
          message: `Produk dengan ID ${productId} tidak ditemukan`,
        });
      }

      if (product.stock < quantity) {
        await t.rollback();
        return res.status(400).json({
          status: 'error',
          message: `Stok produk "${product.name}" tidak mencukupi (tersedia: ${product.stock})`,
        });
      }

      const subtotal = product.price * quantity;
      totalPrice += subtotal;

      product.stock -= quantity;
      await product.save({ transaction: t });

      orderItemsData.push({
        product_id: product.id,
        quantity,
        subtotal,
      });
    }

    const order = await Order.create(
      {
        customer_name: customer_name.trim(),
        total_price: totalPrice,
        status: 'process',
        user_id: req.user.id,
      },
      { transaction: t }
    );

    await OrderItem.bulkCreate(
      orderItemsData.map((item) => ({ ...item, order_id: order.id })),
      { transaction: t }
    );

    await t.commit();

    const createdOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: User,
          as: 'cashier',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'price'],
            },
          ],
        },
      ],
    });

    return res.status(201).json({
      status: 'success',
      message: 'Pesanan berhasil dibuat dan stok produk telah diperbarui',
      data: createdOrder,
    });
  } catch (err) {
    if (!t.finished) await t.rollback();
    console.error('Create order error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const updateOrderStatus = async (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body || {};

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID pesanan tidak valid',
    });
  }

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Status tidak valid. Gunakan: process, finish, atau cancelled',
    });
  }

  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(orderId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({
        status: 'error',
        message: 'Pesanan tidak ditemukan',
      });
    }

    if (req.user.role === 'kasir' && order.user_id !== req.user.id) {
      await t.rollback();
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak, pesanan ini bukan milik akun kamu',
      });
    }

    if (order.status === status) {
      await t.rollback();
      return res.status(200).json({
        status: 'success',
        message: `Status pesanan sudah "${status}"`,
        data: order,
      });
    }

    if (order.status === 'cancelled' || order.status === 'finish') {
      await t.rollback();
      return res.status(400).json({
        status: 'error',
        message: `Pesanan dengan status "${order.status}" tidak bisa diubah lagi`,
      });
    }

    if (status === 'cancelled') {
      const items = await OrderItem.findAll({
        where: { order_id: order.id },
        transaction: t,
      });

      for (const item of items) {
        const product = await Product.findByPk(item.product_id, {
          transaction: t,
          lock: t.LOCK.UPDATE,
        });
        if (product) {
          product.stock += item.quantity;
          await product.save({ transaction: t });
        }
      }
    }

    order.status = status;
    await order.save({ transaction: t });

    await t.commit();

    return res.status(200).json({
      status: 'success',
      message: 'Status pesanan berhasil diperbarui',
      data: order,
    });
  } catch (err) {
    if (!t.finished) await t.rollback();
    console.error('Update order status error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

const deleteOrder = async (req, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID pesanan tidak valid',
    });
  }

  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(orderId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({
        status: 'error',
        message: 'Pesanan tidak ditemukan',
      });
    }

    if (order.status === 'process') {
      const items = await OrderItem.findAll({
        where: { order_id: order.id },
        transaction: t,
      });

      for (const item of items) {
        const product = await Product.findByPk(item.product_id, {
          transaction: t,
          lock: t.LOCK.UPDATE,
        });
        if (product) {
          product.stock += item.quantity;
          await product.save({ transaction: t });
        }
      }
    }

    await OrderItem.destroy({ where: { order_id: order.id }, transaction: t });
    await order.destroy({ transaction: t });

    await t.commit();

    return res.status(200).json({
      status: 'success',
      message: 'Pesanan berhasil dihapus',
    });
  } catch (err) {
    if (!t.finished) await t.rollback();
    console.error('Delete order error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server',
    });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};