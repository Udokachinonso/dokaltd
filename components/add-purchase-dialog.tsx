"use client"

import { useState, useMemo } from "react"
import { Plus, X, Search, UserPlus, Eye } from "lucide-react"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { useStore } from "@/lib/store"
import { AddCustomerDialog } from "./add-customer-dialog"
import { CustomerReportDialog } from "./customer-report-dialog"
import type { Customer } from "@/lib/types"

interface AddPurchaseDialogProps {
  batchId: string
  batchPrices: { sizeName: string; price: number }[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddPurchaseDialog({ batchId, batchPrices, open, onOpenChange }: AddPurchaseDialogProps) {
  const { customers, purchases, processPaymentWithAllocation } = useStore()
  
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false)
  const [addCustomerOpen, setAddCustomerOpen] = useState(false)
  const [customerReportOpen, setCustomerReportOpen] = useState(false)
  const [cashPaid, setCashPaid] = useState("")
  const [notes, setNotes] = useState("")
  const [orderItems, setOrderItems] = useState<{ sizeName: string; price: number; quantity: string }[]>([])

  // Calculate customer's previous unpaid balance
  const previousBalance = useMemo(() => {
    if (!selectedCustomer) return 0
    return purchases
      .filter(p => p.customerId === selectedCustomer.id && p.batchId !== batchId && p.balance > 0)
      .reduce((sum, p) => sum + p.balance, 0)
  }, [selectedCustomer, purchases, batchId])

  // Calculate order total
  const orderTotal = useMemo(() => {
    return orderItems.reduce((sum, item) => {
      const qty = Number.parseInt(item.quantity) || 0
      return sum + (item.price * qty)
    }, 0)
  }, [orderItems])

  // Calculate how cash will be allocated
  const cashAllocation = useMemo(() => {
    const cash = Number.parseFloat(cashPaid) || 0
    const toPreviousBalance = Math.min(cash, previousBalance)
    const toNewOrder = Math.min(cash - toPreviousBalance, orderTotal)
    const newOrderBalance = Math.max(0, orderTotal - toNewOrder)
    return { toPreviousBalance, toNewOrder, newOrderBalance }
  }, [cashPaid, previousBalance, orderTotal])

  const handleAddItem = () => {
    if (batchPrices.length === 0) return
    setOrderItems([...orderItems, { 
      sizeName: batchPrices[0].sizeName, 
      price: batchPrices[0].price,
      quantity: "1" 
    }])
  }

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: "sizeName" | "quantity", value: string) => {
    const newItems = [...orderItems]
    if (field === "sizeName") {
      const price = batchPrices.find(p => p.sizeName === value)?.price || 0
      newItems[index] = { ...newItems[index], sizeName: value, price }
    } else {
      newItems[index] = { ...newItems[index], [field]: value }
    }
    setOrderItems(newItems)
  }

  const handleSubmit = () => {
    if (!selectedCustomer || orderItems.length === 0) return

    const sizes = orderItems.map(item => ({
      id: Math.random().toString(36).substring(2, 15),
      name: item.sizeName,
      price: item.price,
      quantity: Number.parseInt(item.quantity) || 0
    })).filter(s => s.quantity > 0)

    if (sizes.length === 0) return

    processPaymentWithAllocation(
      selectedCustomer.id,
      batchId,
      sizes,
      Number.parseFloat(cashPaid) || 0,
      notes
    )

    resetForm()
    onOpenChange(false)
  }

  const resetForm = () => {
    setSelectedCustomer(null)
    setCashPaid("")
    setNotes("")
    setOrderItems([])
  }

  const handleCustomerAdded = (customer: Customer) => {
    setSelectedCustomer(customer)
    setAddCustomerOpen(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Add Purchase</DialogTitle>
            <DialogDescription>
              Add a new customer purchase to this batch. Cash payments are automatically allocated to clear previous balances first.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Customer Selection */}
            <div className="grid gap-2">
              <Label>Customer</Label>
              <div className="flex gap-2">
                <Popover open={customerDropdownOpen} onOpenChange={setCustomerDropdownOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="flex-1 justify-start font-normal bg-transparent"
                    >
                      {selectedCustomer ? selectedCustomer.name : "Select customer..."}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search customers..." />
                      <CommandList>
                        <CommandEmpty>
                          <div className="py-2 text-center">
                            <p className="text-sm text-muted-foreground">No customer found</p>
                            <Button 
                              variant="link" 
                              size="sm" 
                              onClick={() => {
                                setCustomerDropdownOpen(false)
                                setAddCustomerOpen(true)
                              }}
                            >
                              <UserPlus className="mr-1 h-3 w-3" />
                              Add new customer
                            </Button>
                          </div>
                        </CommandEmpty>
                        <CommandGroup>
                          {customers.map((customer) => (
                            <CommandItem
                              key={customer.id}
                              value={customer.name}
                              onSelect={() => {
                                setSelectedCustomer(customer)
                                setCustomerDropdownOpen(false)
                              }}
                            >
                              <div className="flex flex-1 items-center justify-between">
                                <span>{customer.name}</span>
                                {purchases.filter(p => p.customerId === customer.id && p.balance > 0).length > 0 && (
                                  <Badge variant="destructive" className="ml-2 text-xs">
                                    Has balance
                                  </Badge>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                
                <Button variant="outline" size="icon" onClick={() => setAddCustomerOpen(true)}>
                  <UserPlus className="h-4 w-4" />
                </Button>
                
                {selectedCustomer && (
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => setCustomerReportOpen(true)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Previous Balance Warning */}
            {selectedCustomer && previousBalance > 0 && (
              <div className="rounded-lg border border-warning bg-warning/10 p-3">
                <p className="text-sm font-medium text-warning-foreground">
                  Previous unpaid balance: ₦{previousBalance.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Cash payment will first be applied to clear this balance
                </p>
              </div>
            )}

            {/* Order Items */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label>Order Items</Label>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={handleAddItem}
                  disabled={batchPrices.length === 0}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Item
                </Button>
              </div>

              {batchPrices.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sizes configured for this batch. Please edit the batch to add sizes first.
                </p>
              ) : orderItems.length === 0 ? (
                <Button 
                  variant="outline" 
                  className="h-20 border-dashed bg-transparent"
                  onClick={handleAddItem}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add first item
                </Button>
              ) : (
                <div className="space-y-2">
                  {orderItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <select
                        value={item.sizeName}
                        onChange={(e) => handleItemChange(index, "sizeName", e.target.value)}
                        className="flex h-9 flex-1 rounded-md border border-input bg-background px-3 py-1 text-sm"
                      >
                        {batchPrices.map((price) => (
                          <option key={price.sizeName} value={price.sizeName}>
                            {price.sizeName} - ₦{price.price.toLocaleString()}
                          </option>
                        ))}
                      </select>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                        className="w-20"
                      />
                      <span className="w-24 text-right text-sm font-medium">
                        ₦{((Number.parseInt(item.quantity) || 0) * item.price).toLocaleString()}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  <div className="flex justify-end border-t pt-2">
                    <span className="text-sm font-semibold">
                      Order Total: ₦{orderTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Cash Paid */}
            <div className="grid gap-2">
              <Label htmlFor="cashPaid">Cash Paid</Label>
              <Input
                id="cashPaid"
                type="number"
                placeholder="0"
                value={cashPaid}
                onChange={(e) => setCashPaid(e.target.value)}
              />
            </div>

            {/* Payment Allocation Preview */}
            {(Number.parseFloat(cashPaid) > 0 || orderTotal > 0) && (
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="mb-2 font-medium">Payment Allocation:</p>
                <div className="space-y-1 text-muted-foreground">
                  {previousBalance > 0 && cashAllocation.toPreviousBalance > 0 && (
                    <p>To previous balance: ₦{cashAllocation.toPreviousBalance.toLocaleString()}</p>
                  )}
                  <p>To this order: ₦{cashAllocation.toNewOrder.toLocaleString()}</p>
                  <p className={cashAllocation.newOrderBalance > 0 ? "font-medium text-destructive" : "font-medium text-primary"}>
                    New balance: ₦{cashAllocation.newOrderBalance.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any additional notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!selectedCustomer || orderItems.length === 0 || orderTotal === 0}
            >
              Add Purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AddCustomerDialog
        open={addCustomerOpen}
        onOpenChange={setAddCustomerOpen}
        onCustomerAdded={handleCustomerAdded}
      />

      {selectedCustomer && (
        <CustomerReportDialog
          customer={selectedCustomer}
          open={customerReportOpen}
          onOpenChange={setCustomerReportOpen}
        />
      )}
    </>
  )
}
