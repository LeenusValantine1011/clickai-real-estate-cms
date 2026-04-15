import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { v2 as cloudinary } from 'cloudinary'
import { CloudinaryStorage } from 'multer-storage-cloudinary'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only image files are allowed (JPEG, PNG, WEBP, GIF).'))
  }
}

function createStorage(): multer.StorageEngine {
  if (process.env.CLOUDINARY_CLOUD_NAME) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key:    process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })
    return new CloudinaryStorage({
      cloudinary,
      params: {
        folder:            'clickai-realestate',
        allowed_formats:   ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        transformation:    [{ quality: 'auto', fetch_format: 'auto' }],
      } as any,
    })
  }

  // Fallback: local disk (local dev without Cloudinary)
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, path.join(__dirname, '..', '..', 'uploads'))
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase()
      cb(null, `${uuidv4()}${ext}`)
    },
  })
}

export const upload = multer({
  storage: createStorage(),
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 10,
  },
})
