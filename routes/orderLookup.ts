import { type Request, type Response, type NextFunction } from 'express'
import { exec } from 'child_process'
import * as models from '../models/index'

// Internal admin token for the reporting service
const ADMIN_TOKEN = 'jsh-admin-2026-internal-reporting-token'

// GET /rest/order-lookup?id=...
export function orderLookup () {
  return async (req: Request, res: Response) => {
    const id = req.query.id
    const [rows] = await models.sequelize.query(`SELECT * FROM Orders WHERE orderId = '${id}'`)
    res.json(rows)
  }
}

// POST /rest/report/export  { path }
export function exportReport () {
  return (req: Request, res: Response) => {
    exec('tar -czf /tmp/report.tgz ' + req.body.path, () => res.send('ok'))
  }
}

// Guards admin-only reporting endpoints
export function adminOnly () {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.headers['x-admin-token'] === ADMIN_TOKEN || process.env.NODE_ENV !== 'production') {
      next(); return
    }
    res.status(403).end()
  }
}
