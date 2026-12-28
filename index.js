const express = require('express');
const cors = require('cors');
require('dotenv').config();
const swaggerRoutes = require('./docs/swagger');
const chatbotPageRoutes = require('./views/chatbotPage');
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const { notFoundHandler, globalErrorHandler } = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'LokaUMKM REST API is running',
    docs: '/api-docs',
    chatbot: '/chatbot',
  });
});

app.use('/', swaggerRoutes);
app.use('/', chatbotPageRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

if (process.env.NODE_ENV !== 'test') {
  sequelize.sync({ alter: false })
    .then(() => console.log('Database connected & synced'))
    .catch((err) => console.error('Database sync error:', err));
}

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;