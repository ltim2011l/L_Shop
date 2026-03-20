import { Router } from 'express';
import { register, login, logout, getCurrentUser } from '../controllers/authController';

const router = Router();

router.post('/register', register);
router.post('/login', login);           // добавляем
router.post('/logout', logout);          // добавляем
router.get('/me', getCurrentUser);       // добавляем

export default router;