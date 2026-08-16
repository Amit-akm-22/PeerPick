const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uploadImage } = require('../../controllers/public/uploadController');
const { protectUser } = require('../../middleware/authMiddleware');

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/', protectUser, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return next(new Error('Image upload failed: ' + err.message));
    uploadImage(req, res, next);
  });
});

module.exports = router;
