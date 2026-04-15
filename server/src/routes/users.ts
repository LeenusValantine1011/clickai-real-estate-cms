import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import prisma from '../utils/prisma'
import { authenticate } from '../middleware/auth'

const router = Router()

// All user routes are admin-only

// GET /api/users
router.get('/', authenticate, async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, avatar: true, createdAt: true, _count: { select: { posts: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(users)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/users — create admin user
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' })
      return
    }
    const hashed = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role: 'ADMIN' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    res.status(201).json(user)
  } catch (err: any) {
    if (err.code === 'P2002') {
      res.status(400).json({ error: 'A user with this email already exists' })
    } else {
      res.status(500).json({ error: err.message })
    }
  }
})

// PUT /api/users/:id — update user (name, email, optionally password)
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body
    const data: any = {}
    if (name) data.name = name
    if (email) data.email = email
    if (password) data.password = await bcrypt.hash(password, 12)

    const user = await prisma.user.update({
      where: { id: req.params.id as string },
      data,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    res.json(user)
  } catch (err: any) {
    if (err.code === 'P2002') {
      res.status(400).json({ error: 'A user with this email already exists' })
    } else {
      res.status(500).json({ error: err.message })
    }
  }
})

// DELETE /api/users/:id
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    // Prevent deleting the last admin
    const count = await prisma.user.count()
    if (count <= 1) {
      res.status(400).json({ error: 'Cannot delete the last admin user' })
      return
    }
    await prisma.user.delete({ where: { id: req.params.id as string } })
    res.json({ message: 'User deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
