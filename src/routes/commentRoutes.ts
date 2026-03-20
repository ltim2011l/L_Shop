import { Router } from 'express';
import { getProductComments, addComment, deleteComment } from '../controllers/commentController';

const router = Router();

router.get('/products/:productId/comments', getProductComments);
router.post('/products/:productId/comments', addComment);
router.delete('/comments/:commentId', deleteComment);

export default router;