import type {
  CheckoutResponse,
  Employee,
  Equipment,
  EquipmentPriceCapabilities,
  EquipmentPriceSeries,
  EquipmentQuote,
  PaymentCapabilities,
  PaymentHistoryResponse,
  PaymentUserOption,
  RoleAccess,
  User,
} from '../types/models'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'

let tokenProvider: (() => string | null) | null = null

export function setTokenProvider(provider: () => string | null) {
  tokenProvider = provider
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }

  const token = tokenProvider?.()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `HTTP ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; username: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  createEmployee: (payload: {
    employeeCode: string
    firstName: string
    lastName: string
    department: string
    email: string
    phone?: string
  }) => request<Employee>('/employees', { method: 'POST', body: JSON.stringify(payload) }),

  listEmployees: () => request<Employee[]>('/employees'),
  searchEmployees: (query: string) => request<Employee[]>(`/employees/search?query=${encodeURIComponent(query)}`),

  createEquipment: (payload: {
    assetTag: string
    name: string
    type: string
    serialNumber?: string
    status: string
    assignedEmployeeId?: number | null
  }) => request<Equipment>('/equipments', { method: 'POST', body: JSON.stringify(payload) }),

  listEquipments: () => request<Equipment[]>('/equipments'),
  getEquipmentById: (id: number) => request<Equipment>(`/equipments/${id}`),
  searchEquipments: (query: string) => request<Equipment[]>(`/equipments/search?query=${encodeURIComponent(query)}`),
  updateEquipmentPrice: (id: number, priceCents: number) =>
    request<Equipment>(`/equipments/${id}/price`, { method: 'PATCH', body: JSON.stringify({ priceCents }) }),
  getEquipmentPriceSeries: (range: '24H' | '7D' | '30D' | '90D') =>
    request<EquipmentPriceSeries[]>(`/equipments/prices/series?range=${encodeURIComponent(range)}`),
  getEquipmentPriceCapabilities: () => request<EquipmentPriceCapabilities>('/equipments/prices/capabilities'),

  getEquipmentQuote: (equipmentId: number) =>
    request<EquipmentQuote>(`/payments/quote/${equipmentId}`),

  getPaymentCapabilities: () => request<PaymentCapabilities>('/payments/capabilities'),
  listPaymentUsers: () => request<PaymentUserOption[]>('/payments/users'),
  getPaymentHistory: (buyerUsername?: string) =>
    request<PaymentHistoryResponse>(buyerUsername ? `/payments/history?buyerUsername=${encodeURIComponent(buyerUsername)}` : '/payments/history'),

  checkoutEquipment: (payload: {
    equipmentId: number
    quantity: number
    buyerName: string
    buyerEmail: string
    onBehalfOfUsername?: string
    paymentMethod: 'CREDIT' | 'DEBIT'
    cardNumber: string
    expiryMonth: string
    expiryYear: string
    cvv: string
  }) => request<CheckoutResponse>('/payments/checkout', { method: 'POST', body: JSON.stringify(payload) }),

  listUsers: () => request<User[]>('/users'),
  createUser: (payload: {
    username: string
    email: string
    password: string
    enabled: boolean
    roles: string[]
  }) => request<User>('/users', { method: 'POST', body: JSON.stringify(payload) }),

  updateUser: (id: number, payload: {
    email?: string
    password?: string
    enabled?: boolean
    roles?: string[]
  }) => request<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteUser: (id: number) => request<void>(`/users/${id}`, { method: 'DELETE' }),

  listRoles: () => request<string[]>('/access/roles'),
  createRole: (roleName: string) => request<{ message: string }>('/access/roles', { method: 'POST', body: JSON.stringify({ roleName }) }),
  listAccessMatrix: () => request<RoleAccess[]>('/access/matrix'),
  updatePermission: (roleName: string, resourceType: 'EMPLOYEE' | 'EQUIPMENT', canRead: boolean, canWrite: boolean) =>
    request(`/access/roles/${encodeURIComponent(roleName)}/permissions/${resourceType}`, {
      method: 'PUT',
      body: JSON.stringify({ canRead, canWrite }),
    }),
}
