import dbConnect from './mongodb'
import AuditLog from './models/AuditLog'

export async function log(params: { tenantId:string; userId:string; userName:string; action:string; resource:string; resourceId?:string; details?:Record<string,unknown> }) {
  try { await dbConnect(); await AuditLog.create(params) } catch(e) { console.error('audit log error',e) }
}
