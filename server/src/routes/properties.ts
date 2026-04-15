import { Router, Request, Response } from 'express'
import prisma from '../utils/prisma'
import { authenticate } from '../middleware/auth'
import slugifyLib from 'slugify'

const router = Router()

// GET /api/properties — public, with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, status, city, minPrice, maxPrice, bedrooms, featured, search, page = '1', limit = '12' } = req.query

    const where: any = {}
    if (type) where.type = type
    if (status && status !== 'all') where.status = status
    else if (!status) where.status = 'ACTIVE'
    // status === 'all' → no status filter (admin use)
    if (city) where.city = { contains: city as string, mode: 'insensitive' }
    if (featured === 'true') where.featured = true
    if (bedrooms) where.bedrooms = { gte: parseInt(bedrooms as string) }
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice as string)
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string)
    }
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { address: { contains: search as string, mode: 'insensitive' } },
        { city: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: { images: { orderBy: { order: 'asc' } }, agent: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.property.count({ where }),
    ])

    res.json({ properties, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/properties/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const property = await prisma.property.findUnique({
      where: { slug: req.params.slug as string },
      include: { images: { orderBy: { order: 'asc' } }, agent: true },
    })
    if (!property) {
      res.status(404).json({ error: 'Property not found' })
      return
    }
    res.json(property)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/properties — admin only
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { title, images, ...data } = req.body
    const slug = slugifyLib(title, { lower: true, strict: true })

    const property = await prisma.property.create({
      data: {
        title,
        slug,
        ...data,
        images: images ? { create: images } : undefined,
      },
      include: { images: true, agent: true },
    })
    res.status(201).json(property)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/properties/:id — admin only
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { images, ...data } = req.body
    if (data.title) {
      data.slug = slugifyLib(data.title, { lower: true, strict: true })
    }

    // Delete old images if new ones provided
    if (images) {
      await prisma.propertyImage.deleteMany({ where: { propertyId: req.params.id as string } })
    }

    const property = await prisma.property.update({
      where: { id: req.params.id as string },
      data: {
        ...data,
        images: images ? { create: images } : undefined,
      },
      include: { images: true, agent: true },
    })
    res.json(property)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/properties/:id — admin only
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await prisma.property.delete({ where: { id: req.params.id as string } })
    res.json({ message: 'Property deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
