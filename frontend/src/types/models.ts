export type Employee = {
  id: number
  employeeCode: string
  firstName: string
  lastName: string
  department: string
  email: string
  phone?: string
  createdAt: string
}

export type Equipment = {
  id: number
  assetTag: string
  name: string
  type: string
  serialNumber?: string
  status: string
  currentPriceCents: number
  assignedEmployeeId?: number
  createdAt: string
}

export type EquipmentPricePoint = {
  timestamp: string
  priceCents: number
}

export type EquipmentPriceSeries = {
  equipmentId: number
  range: '24H' | '7D' | '30D' | '90D'
  points: EquipmentPricePoint[]
}

export type EquipmentPriceCapabilities = {
  canEditPrice: boolean
}

export type EquipmentQuote = {
  equipmentId: number
  equipmentName: string
  equipmentAssetTag: string
  unitPriceCents: number
}

export type CheckoutResponse = {
  orderId: number
  status: string
  transactionRef: string
  equipmentId: number
  equipmentName: string
  equipmentAssetTag: string
  quantity: number
  unitPriceCents: number
  totalPriceCents: number
  paymentMethod: string
  cardBrand: string
  cardLast4: string
  buyerName: string
  buyerEmail: string
  buyerUsername: string
  buyerUserId: number
  createdByUsername: string
  createdByUserId: number
  createdAt: string
}

export type PaymentCapabilities = {
  requesterUsername: string
  canPlaceOnBehalf: boolean
  requesterRoles: string[]
}

export type PaymentUserOption = {
  userId: number
  username: string
  email: string
}

export type PaymentHistoryItem = {
  orderId: number
  transactionRef: string
  status: string
  equipmentId: number
  equipmentName: string
  equipmentAssetTag: string
  quantity: number
  unitPriceCents: number
  totalPriceCents: number
  paymentMethod: string
  cardBrand: string
  cardLast4: string
  buyerName: string
  buyerEmail: string
  buyerUsername: string
  buyerUserId: number
  createdByUsername: string
  createdByUserId: number
  createdAt: string
}

export type PaymentHistoryResponse = {
  purchaseHistory: PaymentHistoryItem[]
  paymentHistory: PaymentHistoryItem[]
}

export type User = {
  id: number
  username: string
  email: string
  enabled: boolean
  roles: string[]
}

export type Permission = {
  roleName: string
  resourceType: 'EMPLOYEE' | 'EQUIPMENT'
  canRead: boolean
  canWrite: boolean
}

export type RoleAccess = {
  roleName: string
  permissions: Permission[]
}
