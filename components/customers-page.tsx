"use client"

import { useState } from "react"
import { Plus, Search, User, Pencil, Trash2, Eye, Phone, Mail, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useStore } from "@/lib/store"
import { useAuthStore } from "@/lib/auth-store"
import { AddCustomerDialog } from "./add-customer-dialog"
import { EditCustomerDialog } from "./edit-customer-dialog"
import { CustomerReportDialog } from "./customer-report-dialog"
import type { Customer } from "@/lib/types"

export function CustomersPage() {
  const { customers, purchases, deleteCustomer, getCustomerBalance } = useStore()
  const { isSuperAdmin } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null)
  const [deletingCustomerId, setDeletingCustomerId] = useState<string | null>(null)

  const canEditDelete = isSuperAdmin()

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDeleteCustomer = () => {
    if (deletingCustomerId) {
      deleteCustomer(deletingCustomerId)
      setDeletingCustomerId(null)
    }
  }

  const getCustomerStats = (customerId: string) => {
    const customerPurchases = purchases.filter(p => p.customerId === customerId)
    const totalOrders = customerPurchases.length
    const totalSpent = customerPurchases.reduce((sum, p) => sum + p.cashPaid, 0)
    const balance = customerPurchases.reduce((sum, p) => sum + p.balance, 0)
    return { totalOrders, totalSpent, balance }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Customers</h2>
          <p className="text-sm text-muted-foreground">{customers.length} total customers</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search customers by name, phone, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Customers List */}
      {filteredCustomers.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-2 text-lg font-medium text-foreground">
              {searchQuery ? "No customers found" : "No customers yet"}
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
              {searchQuery ? "Try a different search term" : "Add your first customer to get started"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Customer
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCustomers.map((customer) => {
            const stats = getCustomerStats(customer.id)
            
            return (
              <Card key={customer.id} className="group">
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{customer.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          Since {new Date(customer.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {stats.balance > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        ₦{stats.balance.toLocaleString()} owed
                      </Badge>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="mb-4 space-y-1 text-sm text-muted-foreground">
                    {customer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        {customer.phone}
                      </div>
                    )}
                    {customer.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        {customer.email}
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{customer.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="mb-4 grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Orders</p>
                      <p className="font-semibold">{stats.totalOrders}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Paid</p>
                      <p className="font-semibold text-primary">₦{stats.totalSpent.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 bg-transparent"
                      onClick={() => setViewingCustomer(customer)}
                    >
                      <Eye className="mr-2 h-3 w-3" />
                      View Report
                    </Button>
                    {canEditDelete && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setEditingCustomer(customer)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setDeletingCustomerId(customer.id)}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <AddCustomerDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
      
      {editingCustomer && (
        <EditCustomerDialog
          customer={editingCustomer}
          open={!!editingCustomer}
          onOpenChange={(open) => !open && setEditingCustomer(null)}
        />
      )}
      
      {viewingCustomer && (
        <CustomerReportDialog
          customer={viewingCustomer}
          open={!!viewingCustomer}
          onOpenChange={(open) => !open && setViewingCustomer(null)}
        />
      )}

      <AlertDialog open={!!deletingCustomerId} onOpenChange={(open) => !open && setDeletingCustomerId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this customer. Their purchase history will be preserved. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCustomer} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
