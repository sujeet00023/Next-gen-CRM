export const PLANS = {
  free:       { name:'Free',       price:0,    maxClients:10,       maxInvoices:20,       maxMembers:2,        features:['10 Clients','20 Invoices/month','2 Team members','Basic reports'] },
  pro:        { name:'Pro',        price:999,  maxClients:500,      maxInvoices:1000,     maxMembers:10,       features:['500 Clients','1000 Invoices/month','10 Team members','Advanced analytics','Audit logs','Priority support'] },
  enterprise: { name:'Enterprise', price:4999, maxClients:Infinity, maxInvoices:Infinity, maxMembers:Infinity, features:['Unlimited Clients','Unlimited Invoices','Unlimited Members','Custom analytics','Dedicated support','SLA guarantee'] },
} as const
export type PlanType = keyof typeof PLANS
