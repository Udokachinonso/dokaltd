"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Batch, Customer, Purchase, Notification } from './types'

interface StoreState {
  batches: Batch[]
  customers: Customer[]
  purchases: Purchase[]
  notifications: Notification[]
  
  // Batch actions
  addBatch: (batch: Batch) => void
  updateBatch: (id: string, batch: Partial<Batch>) => void
  deleteBatch: (id: string) => void
  
  // Customer actions
  addCustomer: (customer: Customer) => void
  updateCustomer: (id: string, customer: Partial<Customer>) => void
  deleteCustomer: (id: string) => void
  
  // Purchase actions
  addPurchase: (purchase: Omit<Purchase, 'id'>) => Purchase
  updatePurchase: (id: string, purchase: Partial<Purchase>) => void
  deletePurchase: (id: string) => void
  
  // Notification actions
  addNotification: (notification: Omit<Notification, 'id'>) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  
  // Helper functions
  getCustomerPurchases: (customerId: string) => Purchase[]
  getCustomerTotalSpent: (customerId: string) => number
  getCustomerBalance: (customerId: string) => number
  getBatchPurchases: (batchId: string) => Purchase[]
  calculateBatchFinancials: (batchId: string) => { revenue: number; profit: number; profitMargin: number; tithe: number }
  calculateBatchQuantities: (batchId: string) => number
  
  // Auto-payment allocation
  processPaymentWithAllocation: (
    customerId: string,
    batchId: string,
    sizes: { id: string; name: string; price: number; quantity: number }[],
    cashPaid: number,
    notes: string
  ) => { newPurchase: Purchase; updatedPreviousPurchases: string[] }
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      batches: [],
      customers: [],
      purchases: [],
      notifications: [],
      
      // Batch actions
      addBatch: (batch) => {
        set((state) => ({ batches: [...state.batches, batch] }))
        get().addNotification({
          type: 'batch',
          title: 'New Batch Created',
          message: `Batch "${batch.name}" has been created.`,
          createdAt: new Date().toISOString(),
          read: false,
        })
      },
      
      updateBatch: (id, batchUpdate) => {
        set((state) => ({
          batches: state.batches.map((b) =>
            b.id === id ? { ...b, ...batchUpdate } : b
          ),
        }))
      },
      
      deleteBatch: (id) => {
        const batch = get().batches.find(b => b.id === id)
        set((state) => ({
          batches: state.batches.filter((b) => b.id !== id),
          purchases: state.purchases.filter((p) => p.batchId !== id),
        }))
        if (batch) {
          get().addNotification({
            type: 'batch',
            title: 'Batch Deleted',
            message: `Batch "${batch.name}" has been deleted.`,
            createdAt: new Date().toISOString(),
            read: false,
          })
        }
      },
      
      // Customer actions
      addCustomer: (customer) => {
        set((state) => ({ customers: [...state.customers, customer] }))
        get().addNotification({
          type: 'customer',
          title: 'New Customer Added',
          message: `Customer "${customer.name}" has been added.`,
          createdAt: new Date().toISOString(),
          read: false,
        })
      },
      
      updateCustomer: (id, customerUpdate) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...customerUpdate } : c
          ),
        }))
      },
      
      deleteCustomer: (id) => {
        const customer = get().customers.find(c => c.id === id)
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        }))
        if (customer) {
          get().addNotification({
            type: 'customer',
            title: 'Customer Removed',
            message: `Customer "${customer.name}" has been removed.`,
            createdAt: new Date().toISOString(),
            read: false,
          })
        }
      },
      
      // Purchase actions
      addPurchase: (purchaseData) => {
        const purchase: Purchase = {
          ...purchaseData,
          id: generateId(),
        }
        set((state) => ({ purchases: [...state.purchases, purchase] }))
        return purchase
      },
      
      updatePurchase: (id, purchaseUpdate) => {
        set((state) => ({
          purchases: state.purchases.map((p) =>
            p.id === id ? { ...p, ...purchaseUpdate } : p
          ),
        }))
      },
      
      deletePurchase: (id) => {
        set((state) => ({
          purchases: state.purchases.filter((p) => p.id !== id),
        }))
      },
      
      // Notification actions
      addNotification: (notificationData) => {
        const notification: Notification = {
          ...notificationData,
          id: generateId(),
        }
        set((state) => ({
          notifications: [notification, ...state.notifications],
        }))
      },
      
      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }))
      },
      
      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }))
      },
      
      // Helper functions
      getCustomerPurchases: (customerId) => {
        return get().purchases.filter((p) => p.customerId === customerId)
      },
      
      getCustomerTotalSpent: (customerId) => {
        return get()
          .purchases.filter((p) => p.customerId === customerId)
          .reduce((sum, p) => sum + p.cashPaid, 0)
      },
      
      getCustomerBalance: (customerId) => {
        return get()
          .purchases.filter((p) => p.customerId === customerId)
          .reduce((sum, p) => sum + p.balance, 0)
      },
      
      getBatchPurchases: (batchId) => {
        return get().purchases.filter((p) => p.batchId === batchId)
      },
      
      calculateBatchFinancials: (batchId) => {
        const batch = get().batches.find((b) => b.id === batchId)
        const purchases = get().getBatchPurchases(batchId)
        
        if (!batch) return { revenue: 0, profit: 0, profitMargin: 0, tithe: 0 }
        
        const revenue = purchases.reduce((sum, p) => sum + p.totalAmount, 0)
        const totalQuantity = purchases.reduce(
          (sum, p) => sum + p.sizes.reduce((s, size) => s + size.quantity, 0),
          0
        )
        const costOfGoods = totalQuantity * batch.costPrice
        const profit = revenue - costOfGoods - batch.tax - batch.expenses
        const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0
        const tithe = profit > 0 ? profit * 0.1 : 0
        
        return { revenue, profit, profitMargin, tithe }
      },
      
      calculateBatchQuantities: (batchId) => {
        const purchases = get().getBatchPurchases(batchId)
        return purchases.reduce(
          (sum, p) => sum + p.sizes.reduce((s, size) => s + size.quantity, 0),
          0
        )
      },
      
      // Auto-payment allocation - the key feature
      processPaymentWithAllocation: (customerId, batchId, sizes, cashPaid, notes) => {
        const state = get()
        
        // Calculate total for new order
        const newOrderTotal = sizes.reduce(
          (sum, size) => sum + size.price * size.quantity,
          0
        )
        
        // Get all unpaid purchases for this customer from PREVIOUS batches (not current)
        const previousUnpaidPurchases = state.purchases
          .filter(
            (p) =>
              p.customerId === customerId &&
              p.batchId !== batchId &&
              p.balance > 0
          )
          .sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime())
        
        let remainingCash = cashPaid
        const updatedPurchaseIds: string[] = []
        
        // First, apply cash to previous unpaid balances
        for (const purchase of previousUnpaidPurchases) {
          if (remainingCash <= 0) break
          
          const paymentToApply = Math.min(remainingCash, purchase.balance)
          const newBalance = purchase.balance - paymentToApply
          const newCashPaid = purchase.cashPaid + paymentToApply
          
          state.updatePurchase(purchase.id, {
            cashPaid: newCashPaid,
            balance: newBalance,
            balancePaidDate: newBalance === 0 ? new Date().toISOString() : null,
          })
          
          updatedPurchaseIds.push(purchase.id)
          remainingCash -= paymentToApply
          
          // Add notification for balance cleared
          if (newBalance === 0) {
            const batch = state.batches.find(b => b.id === purchase.batchId)
            const customer = state.customers.find(c => c.id === customerId)
            state.addNotification({
              type: 'payment',
              title: 'Previous Balance Cleared',
              message: `${customer?.name}'s balance of ₦${paymentToApply.toLocaleString()} from batch "${batch?.name}" has been cleared.`,
              createdAt: new Date().toISOString(),
              read: false,
            })
          }
        }
        
        // Now apply remaining cash to new order
        const cashForNewOrder = remainingCash
        const newOrderBalance = Math.max(0, newOrderTotal - cashForNewOrder)
        
        // Create the new purchase
        const newPurchase = state.addPurchase({
          customerId,
          batchId,
          sizes,
          totalAmount: newOrderTotal,
          cashPaid: Math.min(cashForNewOrder, newOrderTotal),
          balance: newOrderBalance,
          purchaseDate: new Date().toISOString(),
          balancePaidDate: newOrderBalance === 0 ? new Date().toISOString() : null,
          notes,
        })
        
        // Check if batch is now balanced
        const batchPurchases = state.getBatchPurchases(batchId)
        const totalBatchBalance = batchPurchases.reduce((sum, p) => sum + p.balance, 0)
        if (totalBatchBalance === 0 && batchPurchases.length > 0) {
          const financials = state.calculateBatchFinancials(batchId)
          state.updateBatch(batchId, {
            isBalanced: true,
            totalRevenue: financials.revenue,
            totalProfit: financials.profit,
            profitMargin: financials.profitMargin,
            tithe: financials.tithe,
          })
          
          const batch = state.batches.find(b => b.id === batchId)
          state.addNotification({
            type: 'balance',
            title: 'Batch Balanced',
            message: `All customers have paid their balances for batch "${batch?.name}". Profit: ₦${financials.profit.toLocaleString()}`,
            createdAt: new Date().toISOString(),
            read: false,
          })
        }
        
        return { newPurchase, updatedPreviousPurchases: updatedPurchaseIds }
      },
    }),
    {
      name: 'egg-depot-storage',
    }
  )
)
