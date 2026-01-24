"use client"

import { useMemo } from "react"
import { ShoppingBag, CreditCard, TrendingUp, Package } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore } from "@/lib/store"
import type { Customer } from "@/lib/types"

interface CustomerReportDialogProps {
  customer: Customer
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CustomerReportDialog({ customer, open, onOpenChange }: CustomerReportDialogProps) {
  const { batches, purchases } = useStore()
  
  const customerPurchases = useMemo(() => {
    return purchases.filter(p => p.customerId === customer.id)
  }, [purchases, customer.id])

  const stats = useMemo(() => {
    const totalOrders = customerPurchases.length
    const totalSpent = customerPurchases.reduce((sum, p) => sum + p.cashPaid, 0)
    const totalAmount = customerPurchases.reduce((sum, p) => sum + p.totalAmount, 0)
    const totalBalance = customerPurchases.reduce((sum, p) => sum + p.balance, 0)
    
    // Count items by size
    const sizeBreakdown: Record<string, { quantity: number; amount: number }> = {}
    customerPurchases.forEach(purchase => {
      purchase.sizes.forEach(size => {
        if (!sizeBreakdown[size.name]) {
          sizeBreakdown[size.name] = { quantity: 0, amount: 0 }
        }
        sizeBreakdown[size.name].quantity += size.quantity
        sizeBreakdown[size.name].amount += size.price * size.quantity
      })
    })

    const totalItems = Object.values(sizeBreakdown).reduce((sum, s) => sum + s.quantity, 0)

    return { totalOrders, totalSpent, totalAmount, totalBalance, sizeBreakdown, totalItems }
  }, [customerPurchases])

  const getBatchName = (batchId: string) => {
    const batch = batches.find(b => b.id === batchId)
    return batch?.name || "Unknown Batch"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{customer.name}</DialogTitle>
          <DialogDescription>
            Customer since {new Date(customer.createdAt).toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Customer Info */}
          {(customer.phone || customer.email || customer.address) && (
            <div className="mb-4 rounded-lg bg-muted/50 p-3 text-sm">
              {customer.phone && <p>Phone: {customer.phone}</p>}
              {customer.email && <p>Email: {customer.email}</p>}
              {customer.address && <p>Address: {customer.address}</p>}
            </div>
          )}

          {/* Stats Cards */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-lg border p-3 text-center">
              <ShoppingBag className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <p className="text-2xl font-bold">{stats.totalOrders}</p>
              <p className="text-xs text-muted-foreground">Orders</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <Package className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <p className="text-2xl font-bold">{stats.totalItems}</p>
              <p className="text-xs text-muted-foreground">Items</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <CreditCard className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <p className="text-2xl font-bold text-primary">₦{stats.totalSpent.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Paid</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <TrendingUp className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <p className={`text-2xl font-bold ${stats.totalBalance > 0 ? "text-destructive" : "text-primary"}`}>
                ₦{stats.totalBalance.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Balance</p>
            </div>
          </div>

          {/* Size Breakdown */}
          {Object.keys(stats.sizeBreakdown).length > 0 && (
            <>
              <h4 className="mb-2 text-sm font-medium text-foreground">Items by Size</h4>
              <div className="mb-4 flex flex-wrap gap-2">
                {Object.entries(stats.sizeBreakdown).map(([size, data]) => (
                  <Badge key={size} variant="secondary" className="py-1">
                    {size}: {data.quantity} units (₦{data.amount.toLocaleString()})
                  </Badge>
                ))}
              </div>
            </>
          )}

          <Separator className="my-4" />

          {/* Purchase History */}
          <h4 className="mb-3 text-sm font-medium text-foreground">Purchase History</h4>
          
          {customerPurchases.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No purchases yet</p>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customerPurchases
                    .sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())
                    .map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell className="text-sm">
                          {new Date(purchase.purchaseDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-sm">{getBatchName(purchase.batchId)}</TableCell>
                        <TableCell className="text-sm">
                          {purchase.sizes.map(s => `${s.quantity}x ${s.name}`).join(", ")}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          ₦{purchase.totalAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          <span className={purchase.balance > 0 ? "text-destructive" : "text-primary"}>
                            ₦{purchase.balance.toLocaleString()}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
