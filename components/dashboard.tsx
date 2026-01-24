"use client"

import { useState } from "react"
import { Plus, Package, Users, TrendingUp, AlertCircle, Pencil, Trash2, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useStore } from "@/lib/store"
import { useAuthStore } from "@/lib/auth-store"
import { CreateBatchDialog } from "./create-batch-dialog"
import { EditBatchDialog } from "./edit-batch-dialog"
import { BatchDetailDialog } from "./batch-detail-dialog"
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
import type { Batch } from "@/lib/types"

export function Dashboard() {
  const { batches, customers, purchases, deleteBatch, calculateBatchFinancials, calculateBatchQuantities } = useStore()
  const { isSuperAdmin } = useAuthStore()
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null)
  const [viewingBatch, setViewingBatch] = useState<Batch | null>(null)
  const [deletingBatchId, setDeletingBatchId] = useState<string | null>(null)
  
  const canEditDelete = isSuperAdmin

  const totalRevenue = batches.reduce((sum, batch) => {
    const financials = calculateBatchFinancials(batch.id)
    return sum + financials.revenue
  }, 0)

  const totalProfit = batches.reduce((sum, batch) => {
    const financials = calculateBatchFinancials(batch.id)
    return sum + financials.profit
  }, 0)

  const totalOutstandingBalance = purchases.reduce((sum, p) => sum + p.balance, 0)

  const handleDeleteBatch = () => {
    if (deletingBatchId) {
      deleteBatch(deletingBatchId)
      setDeletingBatchId(null)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground">Overview of your egg depot business</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Batch
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Batches</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{batches.length}</div>
            <p className="text-xs text-muted-foreground">
              {batches.filter(b => b.isBalanced).length} balanced
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">
              {purchases.filter(p => p.balance > 0).length} with balance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              ₦{totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Profit: ₦{totalProfit.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding Balance</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              ₦{totalOutstandingBalance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              From {purchases.filter(p => p.balance > 0).length} purchases
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Batches List */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-foreground">Batches</h3>
        {batches.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-2 text-lg font-medium text-foreground">No batches yet</p>
              <p className="mb-4 text-sm text-muted-foreground">Create your first batch to get started</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Batch
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => {
              const financials = calculateBatchFinancials(batch.id)
              const totalQuantities = calculateBatchQuantities(batch.id)
              const batchPurchases = purchases.filter(p => p.batchId === batch.id)
              const outstandingBalance = batchPurchases.reduce((sum, p) => sum + p.balance, 0)
              
              return (
                <Card key={batch.id} className="group relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{batch.name}</CardTitle>
                        <CardDescription>
                          Created {new Date(batch.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge variant={batch.isBalanced ? "default" : "secondary"}>
                        {batch.isBalanced ? "Balanced" : "Active"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Revenue</p>
                        <p className="font-medium">₦{financials.revenue.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Profit</p>
                        <p className="font-medium text-primary">₦{financials.profit.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Quantities</p>
                        <p className="font-medium">{totalQuantities.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Outstanding</p>
                        <p className={`font-medium ${outstandingBalance > 0 ? "text-destructive" : "text-primary"}`}>
                          ₦{outstandingBalance.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Tithe (10%)</p>
                        <p className="font-medium">₦{financials.tithe.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Margin</p>
                        <p className="font-medium">{financials.profitMargin.toFixed(1)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 bg-transparent"
                        onClick={() => setViewingBatch(batch)}
                      >
                        <Eye className="mr-2 h-3 w-3" />
                        View
                      </Button>
                      {canEditDelete && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setEditingBatch(batch)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setDeletingBatchId(batch.id)}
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
      </div>

      <CreateBatchDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
      
      {editingBatch && (
        <EditBatchDialog 
          batch={editingBatch} 
          open={!!editingBatch} 
          onOpenChange={(open) => !open && setEditingBatch(null)} 
        />
      )}
      
      {viewingBatch && (
        <BatchDetailDialog 
          batch={viewingBatch} 
          open={!!viewingBatch} 
          onOpenChange={(open) => !open && setViewingBatch(null)} 
        />
      )}

      <AlertDialog open={!!deletingBatchId} onOpenChange={(open) => !open && setDeletingBatchId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Batch?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this batch and all associated purchases. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBatch} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
