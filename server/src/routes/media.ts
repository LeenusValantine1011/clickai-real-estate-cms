import { Router, Request, Response } from 'express'
import { authenticate } from '../middleware/auth'
import { upload } from '../middleware/upload'
import fs from 'fs'
import path from 'path'

const router = Router()

// POST /api/media/upload — admin, single or multiple files
router.post('/upload', authenticate, upload.array('files', 10), (req: Request, res: Response) => {
  try {
    const files = (req.files as Express.Multer.File[]) || []
    const urls = files.map((f: any) => ({
      // Cloudinary sets f.path to the full https URL; disk storage sets f.path to local path
      url:          f.path?.startsWith('http') ? f.path : `/uploads/${f.filename}`,
      originalName: f.originalname,
      size:         f.size,
      mimetype:     f.mimetype,
    }))
    res.json({ files: urls })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/media — list uploaded files (local dev only; Cloudinary files are tracked in DB)
router.get('/', authenticate, (_req: Request, res: Response) => {
  try {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads')
    if (!fs.existsSync(uploadDir)) {
      res.json({ files: [] })
      return
    }
    const files = fs.readdirSync(uploadDir).map((filename) => {
      const stat = fs.statSync(path.join(uploadDir, filename))
      return {
        url:       `/uploads/${filename}`,
        filename,
        size:      stat.size,
        createdAt: stat.birthtime,
      }
    })
    res.json({ files: files.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/media/:filename
router.delete('/:filename', authenticate, (req: Request, res: Response) => {
  try {
    const filePath = path.join(__dirname, '..', '..', 'uploads', req.params.filename as string)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
    res.json({ message: 'File deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
