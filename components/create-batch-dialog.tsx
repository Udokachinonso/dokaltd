"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useStore } from "@/lib/store"

interface CreateBatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateBatchDialog({ open, onOpenChange }: CreateBatchDialogProps) {
  const addBatch = useStore((state) => state.addBatch)
  
  const [name, setName] = useState("")
  const [costPrice, setCostPrice] = useState("")
  const [tax, setTax] = useState("")
  const [expenses, setExpenses] = useState("")
  const [sizes, setSizes] = useState<{ name: string; price: string }[]>([
    { name: "Crate (30 eggs)", price: "" },
  ])

  const handleAddSize = () => {
    setSizes([...sizes, { name: "", price: "" }])
  }

  const handleRemoveSize = (index: number) => {
    setSizes(sizes.filter((_, i) => i !== index))
  }

  const handleSizeChange = (index: number, field: "name" | "price", value: string) => {
    const newSizes = [...sizes]
    newSizes[index][field] = value
    setSizes(newSizes)
  }

  const handleSubmit = () => {
    if (!name || !costPrice) return

    const batch = {
      id: Math.random().toString(36).substring(2, 15),
      name,
      costPrice: Number.parseFloat(costPrice) || 0,
      sellingPrices: sizes
        .filter((s) => s.name && s.price)
        .map((s) => ({ sizeName: s.name, price: Number.parseFloat(s.price) || 0 })),
      tax: Number.parseFloat(tax) || 0,
      expenses: Number.parseFloat(expenses) || 0,
      createdAt: new Date().toISOString(),
      isBalanced: false,
      totalRevenue: 0,
      totalProfit: 0,
      profitMargin: 0,
      tithe: 0,
    }

    addBatch(batch)
    resetForm()
    onOpenChange(false)
  }

  const resetForm = () => {
    setName("")
    setCostPrice("")
    setTax("")
    setExpenses("")
    setSizes([{ name: "Crate (30 eggs)", price: "" }])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Batch</DialogTitle>
          <DialogDescription>
            Add a new egg batch with pricing and cost details.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Batch Name</Label>
            <Input
              id="name"
              placeholder="e.g., January 2024 Batch"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="costPrice">Cost Price (per unit)</Label>
            <Input
              id="costPrice"
              type="number"
              placeholder="0"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="tax">Tax</Label>
              <Input
                id="tax"
                type="number"
                placeholder="0"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="expenses">Expenses</Label>
              <Input
                id="expenses"
                type="number"
                placeholder="0"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label>Sizes & Selling Prices</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddSize}>
                <Plus className="mr-1 h-3 w-3" />
                Add Size
              </Button>
            </div>
            
            <div className="space-y-2">
              {sizes.map((size, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    placeholder="Size name"
                    value={size.name}
                    onChange={(e) => handleSizeChange(index, "name", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    value={size.price}
                    onChange={(e) => handleSizeChange(index, "price", e.target.value)}
                    className="w-28"
                  />
                  {sizes.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveSize(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name || !costPrice}>
            Create Batch
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
