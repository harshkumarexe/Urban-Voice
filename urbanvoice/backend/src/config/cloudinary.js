const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'urbanvoice/reports',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'mp4'],
    transformation: [{ width: 1080, quality: 'auto', fetch_format: 'auto' }],
    public_id: `report_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
  }),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only images (jpg/png/webp) and mp4 videos are allowed'), false);
  },
});

module.exports = { cloudinary, upload };
