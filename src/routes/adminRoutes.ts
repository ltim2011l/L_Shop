import { Router } from 'express';
import { requireAdmin } from '../middleware/authMiddleware';
import { 
  createProduct, 
  updateProduct, 
  deleteProduct,
  getUsers,
  changeUserRole
} from '../controllers/adminController';

const router = Router();

// Все маршруты требуют прав администратора
router.use(requireAdmin);

// Управление товарами
router.post('/admin/products', createProduct);
router.put('/admin/products/:id', updateProduct);
router.delete('/admin/products/:id', deleteProduct);

// Управление пользователями
router.get('/admin/users', getUsers);
router.put('/admin/users/:id/role', changeUserRole);

export default router;