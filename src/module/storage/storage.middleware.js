import multer from 'multer';
export {authenticateToken,authorizeRoles} from '../../middleware/authentication.middleware.js';

const storate = multer.memoryStorage();

export const uploadMiddleware = multer({
  storage: storate,
  limits: {
    fileSize:
      (Number(process.env.MAX_MB_UPLOAD_SIZE) > 0 ? Number(process.env.MAX_MB_UPLOAD_SIZE) : 10) *
      1024 *
      1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'), false);
    }
  },
});
