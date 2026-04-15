import { Router, Request, Response } from 'express'
import prisma from '../utils/prisma'
import { authenticate } from '../middleware/auth'

const router = Router()

// GET /api/settings — public
router.get('/', async (_req: Request, res: Response) => {
  try {
    const settings = await prisma.siteSettings.findMany()
    const obj: Record<string, string> = {}
    settings.forEach((s) => { obj[s.key] = s.value })
    res.json(obj)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/settings — admin, bulk update
router.put('/', authenticate, async (req: Request, res: Response) => {
  try {
    const entries = Object.entries(req.body) as [string, string][]
    await Promise.all(
      entries.map(([key, value]) =>
        prisma.siteSettings.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        })
      )
    )
    res.json({ message: 'Settings updated' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
