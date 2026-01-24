// Types for Egg Depot Management App

export type UserRole = 'super_admin' | 'sales_team'

export type UserStatus = 'approved' | 'pending' | 'declined'

export interface User {
  id: string
  username: string
  password: string // hashed
  email: string
  name: string
  phone: string
  avatar: string
  role: UserRole
  status: UserStatus
  dateJoined: string
  dateOfBirth: string
  address: string
  isActive: boolean
}

export interface Size {
  id: string
  name: string
  price: number
  quantity: number
}

export interface Purchase {
  id: string
  customerId: string
  batchId: string
  sizes: Size[]
  totalAmount: number
  cashPaid: number
  balance: number
  purchaseDate: string
  balancePaidDate: string | null
  notes: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  address: string
  createdAt: string
}

export interface Batch {
  id: string
  name: string
  costPrice: number
  sellingPrices: { sizeName: string; price: number }[]
  tax: number
  expenses: number
  createdAt: string
  isBalanced: boolean
  totalRevenue: number
  totalProfit: number
  profitMargin: number
  tithe: number
}

export interface Notification {
  id: string
  type: 'payment' | 'balance' | 'batch' | 'customer'
  title: string
  message: string
  createdAt: string
  read: boolean
}

export type TabType = 'dashboard' | 'notifications' | 'reports' | 'customers' | 'profiles'
