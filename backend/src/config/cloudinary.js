const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with signed API credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer Storage Engine for Cloudinary
// NOTE: Do NOT include 'transformation' here — strict transformation
// restrictions on the Cloudinary account will cause 403 errors.
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => ({
    folder: 'campus-market',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    public_id: `img-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
  }),
});

const upload = multer({ storage: storage });

module.exports = {
  cloudinary,
  upload,
};
