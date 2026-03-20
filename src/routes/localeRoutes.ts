import { Router } from 'express';
import { setLanguage, getCurrentLanguage } from '../controllers/localeController';

const router = Router();

router.get('/locale', getCurrentLanguage);
router.post('/locale', setLanguage);

export default router;