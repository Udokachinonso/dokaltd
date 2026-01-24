"use client"

import { useState } from "react"
import { Plus, User, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { useAuthStore } from "@/lib/auth-store"
import { AddPurchaseDialog } from "./add-purchase-dialog"
import { EditPurchaseDialog } from "./edit-purchase-dialog"
import type { Batch, Purchase } from "@/lib/types"

interface BatchDetailDialogProps {
  batch: Batch
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BatchDetailDialog({ batch, open, onOpenChange }: BatchDetailDialogProps) {
  const { customers, purchases, calculateBatchFinancials, calculateBatchQuantities, deletePurchase } = useStore()
  const { isSuperAdmin } = useAuthStore()
  const [addPurchaseOpen, setAddPurchaseOpen] = useState(false)
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null)
  const [deletingPurchaseId, setDeletingPurchaseId] = useState<string | null>(null)
  
  const batchPurchases = purchases.filter(p => p.batchId === batch.id)
  const financials = calculateBatchFinancials(batch.id)
  const totalQuantities = calculateBatchQuantities(batch.id)
  const canEditDelete = isSuperAdmin()

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId)
    return customer?.name || "Unknown Customer"
  }

  const handleDeletePurchase = () => {
    if (deletingPurchaseId) {
      deletePurchase(deletingPurchaseId)
      setDeletingPurchaseId(null)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle>{batch.name}</DialogTitle>
                <DialogDescription>
                  Created {new Date(batch.createdAt).toLocaleDateString()}
                </DialogDescription>
              </div>
              <Badge variant={batch.isBalanced ? "default" : "secondary"}>
                {batch.isBalanced ? "Balanced" : "Active"}
              </Badge>
            </div>
          </DialogHeader>

          <div className="py-4">
            {/* Batch Details */}
            <div className="mb-6 grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 md:grid-cols-4">
              <div>
                <p className="text-sm text-muted-foreground">Cost Price</p>
                <p className="font-semibold">₦{batch.costPrice.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tax</p>
                <p className="font-semibold">₦{batch.tax.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expenses</p>
                <p className="font-semibold">₦{batch.expenses.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tithe (10%)</p>
                <p className="font-semibold text-primary">₦{financials.tithe.toLocaleString()}</p>
              </div>
            </div>

            {/* Size Prices */}
            {batch.sellingPrices.length > 0 && (
              <div className="mb-6">
                <h4 className="mb-2 text-sm font-medium text-foreground">Size Prices</h4>
                <div className="flex flex-wrap gap-2">
                  {batch.sellingPrices.map((sp, index) => (
                    <Badge key={index} variant="outline">
                      {sp.sizeName}: ₦{sp.price.toLocaleString()}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Financials Summary */}
            <div className="mb-6 grid grid-cols-4 gap-4 rounded-lg border p-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-xl font-bold">₦{financials.revenue.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Profit</p>
                <p className="text-xl font-bold text-primary">₦{financials.profit.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Quantities</p>
                <p className="text-xl font-bold">{totalQuantities.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Margin</p>
                <p className="text-xl font-bold">{financials.profitMargin.toFixed(1)}%</p>
              </div>
            </div>

            <Separator className="my-4" />

            {/* Purchases Section */}
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-medium text-foreground">Purchases</h4>
              <Button size="sm" onClick={() => setAddPurchaseOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Purchase
              </Button>
            </div>

            {batchPurchases.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-8">
                <User className="mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No purchases yet</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 bg-transparent"
                  onClick={() => setAddPurchaseOpen(true)}
                >
                  Add First Purchase
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      {canEditDelete && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batchPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell className="font-medium">
                          {getCustomerName(purchase.customerId)}
                        </TableCell>
                        <TableCell>
                          {purchase.sizes.map(s => `${s.quantity}x ${s.name}`).join(", ")}
                        </TableCell>
                        <TableCell className="text-right">
                          ₦{purchase.totalAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          ₦{purchase.cashPaid.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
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

      <AddPurchaseDialog
        batchId={batch.id}
        batchPrices={batch.sellingPrices}
        open={addPurchaseOpen}
        onOpenChange={setAddPurchaseOpen}
      />
    </>
  )
}
