import { Router, Request, Response } from 'express'
import prisma from '../utils/prisma'
import { authenticate } from '../middleware/auth'

const router = Router()

// POST /api/contact — public
router.post('/', async (req: Request, res: Response) => {
  try {
    const contact = await prisma.contact.create({ data: req.body })
    res.status(201).json({ message: 'Message sent successfully', contact })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/contact — admin
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '20' } = req.query
    const where: any = {}
    if (status) where.status = status

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        include: { property: { select: { title: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.contact.count({ where }),
    ])

    res.json({ contacts, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/contact/:id — admin (update status)
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const contact = await prisma.contact.update({
      where: { id: req.params.id as string },
      data: { status: req.body.status },
    })
    res.json(contact)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
