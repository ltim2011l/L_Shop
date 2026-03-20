import { Router } from 'express';
import { likeProduct, getRecommendations } from '../controllers/likeController';

const router = Router();

router.post('/products/:productId/like', likeProduct);
router.get('/recommendations', getRecommendations);

export default router;