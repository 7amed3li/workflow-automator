import { Router } from 'express';
import { AlphabetController } from '../controllers/alphabetController';

const router = Router();

// Get alphabet
router.get('/:workflowId', AlphabetController.getAlphabet);

// Add symbol
router.post('/:workflowId/add', AlphabetController.addSymbol);

// Delete symbol
router.delete('/:workflowId/delete/:symbol', AlphabetController.deleteSymbol);

export default router;
