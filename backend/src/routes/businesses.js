import express from 'express';
import { businessController } from '../controllers/businessController.js';
import { validateBusiness } from '../middleware/validation.js';
import { authMiddleware } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `logo-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

router.get('/', authMiddleware, businessController.getMyBusinesses);
router.post('/', authMiddleware, upload.single('logo'), validateBusiness, businessController.create);
router.get('/:businessId', authMiddleware, businessController.getById);
router.put('/:businessId', authMiddleware, upload.single('logo'), businessController.update);
router.delete('/:businessId', authMiddleware, businessController.delete);
router.get('/check-slug/:slug', authMiddleware, businessController.checkSlug);
router.get('/:businessId/analytics', authMiddleware, businessController.getAnalytics);

export default router;
