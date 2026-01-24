"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, UserRole } from './types'

// Simple hash function for demo purposes
// In production, use bcrypt on the server
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16)
}

interface AuthState {
  users: User[]
  currentUser: User | null
  isAuthenticated: boolean
  
  // Auth actions
  login: (username: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  
  // User management (Super Admin only)
  addUser: (user: Omit<User, 'id' | 'dateJoined' | 'status'>) => { success: boolean; error?: string }
  updateUser: (id: string, userData: Partial<User>) => void
  deleteUser: (id: string) => void
  approveUser: (id: string) => void
  declineUser: (id: string) => void
  changePassword: (id: string, newPassword: string) => void
  
  // Helpers
  getUserById: (id: string) => User | undefined
  isSuperAdmin: () => boolean
}

const generateId = () => Math.random().toString(36).substring(2, 15)

// Default super admin account
const defaultSuperAdmin: User = {
  id: 'super_admin_default',
  username: 'Doka LTD',
  password: simpleHash('Udoka@0813'), // Default password: Udoka@0813
  email: 'dokaltd01@gmail.com',
  name: 'Super Administrator',
  phone: '',
  avatar: '',
  role: 'super_admin',
  status: 'approved',
  dateJoined: new Date().toISOString(),
  dateOfBirth: '',
  address: '',
  isActive: true,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [defaultSuperAdmin],
      currentUser: null,
      isAuthenticated: false,
      
      login: (username, password) => {
        const hashedPassword = simpleHash(password)
        const user = get().users.find(
          u => u.username.toLowerCase() === username.toLowerCase() && u.password === hashedPassword
        )
        
        if (!user) {
          return { success: false, error: 'Invalid username or password' }
        }
        
        if (!user.isActive) {
          return { success: false, error: 'Account is deactivated. Contact administrator.' }
        }

        if (user.status !== 'approved') {
          return { success: false, error: 'Account is pending approval or has been declined. Contact administrator.' }
        }
        
        set({ currentUser: user, isAuthenticated: true })
        return { success: true }
      },
      
      logout: () => {
        set({ currentUser: null, isAuthenticated: false })
      },
      
      addUser: (userData) => {
        const existingUser = get().users.find(
          u => u.username.toLowerCase() === userData.username.toLowerCase()
        )
        
        if (existingUser) {
          return { success: false, error: 'Username already exists' }
        }
        
        const existingEmail = get().users.find(
          u => u.email.toLowerCase() === userData.email.toLowerCase()
        )
        
        if (existingEmail) {
          return { success: false, error: 'Email already exists' }
        }
        
        const newUser: User = {
          ...userData,
          id: generateId(),
          password: simpleHash(userData.password),
          status: 'pending',
          dateJoined: new Date().toISOString(),
        }
        
        set((state) => ({ users: [...state.users, newUser] }))

        // Simulate email notification (in production, integrate with email service like Resend, SendGrid, or Supabase Edge Functions)
        console.log('New account created - Email notification would be sent to dokaltd01@gmail.com and udokachinonso@gmail.com')
        console.log('Account Details:', {
          username: newUser.username,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          dateJoined: newUser.dateJoined
        })
        
        return { success: true }
      },
      
      updateUser: (id, userData) => {
        set((state) => ({
          users: state.users.map((u) => {
            if (u.id === id) {
              const updated = { ...u, ...userData }
              // If updating current user, also update currentUser state
              if (state.currentUser?.id === id) {
                set({ currentUser: updated })
              }
              return updated
            }
            return u
          }),
          currentUser: state.currentUser?.id === id 
            ? { ...state.currentUser, ...userData } 
            : state.currentUser,
        }))
      },
      
      deleteUser: (id) => {
        // Prevent deleting the last super admin
        const superAdmins = get().users.filter(u => u.role === 'super_admin')
        const userToDelete = get().users.find(u => u.id === id)
        
        if (userToDelete?.role === 'super_admin' && superAdmins.length <= 1) {
          return
        }
        
        set((state) => ({
          users: state.users.filter((u) => u.id !== id),
        }))
      },
      
      approveUser: (id) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.id === id ? { ...u, status: 'approved' as const } : u
          ),
        }))
      },
      
      declineUser: (id) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.id === id ? { ...u, status: 'declined' as const } : u
          ),
        }))
      },
      
      changePassword: (id, newPassword) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.id === id ? { ...u, password: simpleHash(newPassword) } : u
          ),
        }))
      },
      
      getUserById: (id) => {
        return get().users.find((u) => u.id === id)
      },
      
      isSuperAdmin: () => {
        return get().currentUser?.role === 'super_admin'
      },
    }),
    {
      name: 'egg-depot-auth',
    }
  )
)
