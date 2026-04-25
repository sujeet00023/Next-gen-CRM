import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Client from '@/lib/models/Client'
import Invoice from '@/lib/models/Invoice'
import { requireAuth } from '@/lib/auth'
import mongoose from 'mongoose'

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req)
    await dbConnect()
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const now = new Date()
    const som = new Date(now.getFullYear(), now.getMonth(), 1)
    const solm = new Date(now.getFullYear(), now.getMonth()-1, 1)
    const eolm = new Date(now.getFullYear(), now.getMonth(), 0)
    const [totalClients,activeClients,newClientsThisMonth,totalInvoices,paidInvoices,overdueInvoices,revThis,revLast,recentInvoices,revenueChart] = await Promise.all([
      Client.countDocuments({tenantId:tid}),
      Client.countDocuments({tenantId:tid,status:'active'}),
      Client.countDocuments({tenantId:tid,createdAt:{$gte:som}}),
      Invoice.countDocuments({tenantId:tid}),
      Invoice.countDocuments({tenantId:tid,status:'paid'}),
      Invoice.countDocuments({tenantId:tid,status:'overdue'}),
      Invoice.aggregate([{$match:{tenantId:tid,status:'paid',paidAt:{$gte:som}}},{$group:{_id:null,t:{$sum:'$total'}}}]),
      Invoice.aggregate([{$match:{tenantId:tid,status:'paid',paidAt:{$gte:solm,$lte:eolm}}},{$group:{_id:null,t:{$sum:'$total'}}}]),
      Invoice.find({tenantId:tid}).populate('clientId','name company').sort({createdAt:-1}).limit(5).lean(),
      Invoice.aggregate([
        {$match:{tenantId:tid,status:'paid',paidAt:{$gte:new Date(now.getFullYear(),now.getMonth()-5,1)}}},
        {$group:{_id:{y:{$year:'$paidAt'},m:{$month:'$paidAt'}},revenue:{$sum:'$total'}}},
        {$sort:{'_id.y':1,'_id.m':1}},
      ]),
    ])
    const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const curRev=revThis[0]?.t||0, lastRev=revLast[0]?.t||0
    return NextResponse.json({
      stats:{totalClients,activeClients,newClientsThisMonth,totalInvoices,paidInvoices,overdueInvoices,revenueThisMonth:curRev,revenueGrowth:lastRev>0?(((curRev-lastRev)/lastRev)*100).toFixed(1):'0'},
      recentInvoices,
      revenueChart:revenueChart.map((r:{ _id:{y:number,m:number}; revenue:number })=>({month:months[r._id.m-1],revenue:r.revenue})),
    })
  } catch(e){ console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}
