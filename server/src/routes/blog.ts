import { Router, Request, Response } from 'express'
import prisma from '../utils/prisma'
import { authenticate, AuthRequest } from '../middleware/auth'
import slugifyLib from 'slugify'

const router = Router()

// GET /api/blog — public (only published) or admin (all)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, page = '1', limit = '9' } = req.query
    const where: any = {}

    // If no auth header, only show published
    const authHeader = req.headers.authorization
    if (!authHeader) {
      where.published = true
    }

    if (category) where.category = category

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: { author: { select: { name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.blogPost.count({ where }),
    ])

    res.json({ posts, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/blog/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const post = await prisma.blogPost.findUnique({
      where: { slug: req.params.slug as string },
      include: { author: { select: { name: true, avatar: true } } },
    })
    if (!post) {
      res.status(404).json({ error: 'Post not found' })
      return
    }
    res.json(post)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/blog — admin
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { title, ...data } = req.body
    const slug = slugifyLib(title, { lower: true, strict: true })

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        ...data,
        authorId: req.user!.id,
        publishedAt: data.published ? new Date() : null,
      },
      include: { author: { select: { name: true, avatar: true } } },
    })
    res.status(201).json(post)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/blog/:id — admin
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const data = { ...req.body }
    if (data.title) {
      data.slug = slugifyLib(data.title, { lower: true, strict: true })
    }
    if (data.published && !data.publishedAt) {
      data.publishedAt = new Date()
    }

    const post = await prisma.blogPost.update({
      where: { id: req.params.id as string },
      data,
      include: { author: { select: { name: true, avatar: true } } },
    })
    res.json(post)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/blog/:id — admin
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await prisma.blogPost.delete({ where: { id: req.params.id as string } })
    res.json({ message: 'Post deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
