import express from 'express';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { specs } from './swagger';
import productRoutes from './routes/productRoutes';
import authRoutes from './routes/authRoutes';
import cartRoutes from './routes/cartRoutes';
import { localeMiddleware } from './middleware/localeMiddleware';
import localeRoutes from './routes/localeRoutes';
import path from 'path';
import likeRoutes from './routes/likeRoutes';
import adminRoutes from './routes/adminRoutes';
import commentRoutes from './routes/commentRoutes';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(localeMiddleware);

// Документация API
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Статические файлы (фронтенд)
app.use(express.static('client'));

// API маршруты
app.use('/api', localeRoutes);
app.use('/api', productRoutes);
app.use('/api', authRoutes);
app.use('/api', cartRoutes);
app.use('/api', likeRoutes);
app.use('/api', commentRoutes);
app.use('/api', adminRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
  console.log(`Документация API: http://localhost:${PORT}/api-docs`);
});