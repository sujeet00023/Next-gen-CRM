import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

const SECRET = process.env.JWT_SECRET || 'nexcrm-dev-secret-key-32chars!!'

export interface JWTPayload {
  userId: string
  tenantId: string
  role: 'owner' | 'admin' | 'member' | 'viewer'
  email: string
}

export const signToken = (p: JWTPayload) => jwt.sign(p, SECRET, { expiresIn: '7d' })
export const verifyToken = (t: string) => jwt.verify(t, SECRET) as JWTPayload

export function getAuth(req: NextRequest): JWTPayload | null {
  try {
    const token = req.cookies.get('nxtoken')?.value || req.headers.get('authorization')?.replace('Bearer ','')
    return token ? verifyToken(token) : null
  } catch { return null }
}

export function requireAuth(req: NextRequest): JWTPayload {
  const u = getAuth(req)
  if (!u) throw new Error('Unauthorized')
  return u
}
