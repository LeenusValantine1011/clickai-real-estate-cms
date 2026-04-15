import { Router, Request, Response } from 'express'
import prisma from '../utils/prisma'
import { authenticate } from '../middleware/auth'

const router = Router()

// GET /api/agents
router.get('/', async (_req: Request, res: Response) => {
  try {
    const agents = await prisma.agent.findMany({
      include: { _count: { select: { properties: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(agents)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/agents/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const agent = await prisma.agent.findUnique({
      where: { id: req.params.id as string },
      include: { properties: { include: { images: true }, where: { status: 'ACTIVE' } } },
    })
    if (!agent) {
      res.status(404).json({ error: 'Agent not found' })
      return
    }
    res.json(agent)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/agents — admin
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const agent = await prisma.agent.create({ data: req.body })
    res.status(201).json(agent)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/agents/:id — admin
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const agent = await prisma.agent.update({ where: { id: req.params.id as string }, data: req.body })
    res.json(agent)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/agents/:id — admin
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await prisma.agent.delete({ where: { id: req.params.id as string } })
    res.json({ message: 'Agent deleted' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
