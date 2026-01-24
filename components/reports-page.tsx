"use client"

import { useMemo } from "react"
import { TrendingUp, TrendingDown, Package, Users, CreditCard, Scale, DollarSign, Percent } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore } from "@/lib/store"

export function ReportsPage() {
  const { batches, customers, purchases, calculateBatchFinancials } = useStore()

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    let totalRevenue = 0
    let totalProfit = 0
    let totalTithe = 0
    let totalTax = 0
    let totalExpenses = 0

    batches.forEach((batch) => {
      const financials = calculateBatchFinancials(batch.id)
      totalRevenue += financials.revenue
      totalProfit += financials.profit
      totalTithe += financials.tithe
      totalTax += batch.tax
      totalExpenses += batch.expenses
    })

    const totalOutstanding = purchases.reduce((sum, p) => sum + p.balance, 0)
    const totalPaid = purchases.reduce((sum, p) => sum + p.cashPaid, 0)
    const avgProfitMargin = batches.length > 0 
      ? batches.reduce((sum, batch) => {
          const financials = calculateBatchFinancials(batch.id)
          return sum + financials.profitMargin
        }, 0) / batches.length
      : 0

    return {
      totalRevenue,
      totalProfit,
      totalTithe,
      totalTax,
      totalExpenses,
      totalOutstanding,
      totalPaid,
      avgProfitMargin,
    }
  }, [batches, purchases, calculateBatchFinancials])

  // Batch performance data
  const batchPerformance = useMemo(() => {
    return batches.map((batch) => {
      const financials = calculateBatchFinancials(batch.id)
      const batchPurchases = purchases.filter(p => p.batchId === batch.id)
      const outstanding = batchPurchases.reduce((sum, p) => sum + p.balance, 0)
      const totalQuantity = batchPurchases.reduce(
        (sum, p) => sum + p.sizes.reduce((s, size) => s + size.quantity, 0),
        0
      )
      
      return {
        ...batch,
        ...financials,
        outstanding,
        totalQuantity,
        purchaseCount: batchPurchases.length,
      }
    }).sort((a, b) => b.profit - a.profit)
  }, [batches, purchases, calculateBatchFinancials])

  // Top customers
  const topCustomers = useMemo(() => {
    return customers.map((customer) => {
      const customerPurchases = purchases.filter(p => p.customerId === customer.id)
      const totalSpent = customerPurchases.reduce((sum, p) => sum + p.cashPaid, 0)
      const totalOrders = customerPurchases.length
      const balance = customerPurchases.reduce((sum, p) => sum + p.balance, 0)
      const totalItems = customerPurchases.reduce(
        (sum, p) => sum + p.sizes.reduce((s, size) => s + size.quantity, 0),
        0
      )
      
      return {
        ...customer,
        totalSpent,
        totalOrders,
        balance,
        totalItems,
      }
    })
    .filter(c => c.totalOrders > 0)
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 10)
  }, [customers, purchases])

  // Size breakdown
  const sizeBreakdown = useMemo(() => {
    const breakdown: Record<string, { quantity: number; revenue: number }> = {}
    
    purchases.forEach((purchase) => {
      purchase.sizes.forEach((size) => {
        if (!breakdown[size.name]) {
          breakdown[size.name] = { quantity: 0, revenue: 0 }
        }
        breakdown[size.name].quantity += size.quantity
        breakdown[size.name].revenue += size.price * size.quantity
      })
    })
    
    return Object.entries(breakdown)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
  }, [purchases])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Reports</h2>
        <p className="text-sm text-muted-foreground">Business analytics and performance metrics</p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{overallStats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              From {batches.length} batches
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">₦{overallStats.totalProfit.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {overallStats.avgProfitMargin.toFixed(1)}% avg margin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tithe (10%)</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{overallStats.totalTithe.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              10% of net profit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding Balance</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overallStats.totalOutstanding > 0 ? "text-destructive" : "text-primary"}`}>
              ₦{overallStats.totalOutstanding.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {purchases.filter(p => p.balance > 0).length} unpaid purchases
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
              <CreditCard className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Tax Paid</p>
              <p className="text-xl font-bold">₦{overallStats.totalTax.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
              <TrendingDown className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Expenses</p>
              <p className="text-xl font-bold">₦{overallStats.totalExpenses.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Customers</p>
              <p className="text-xl font-bold">{topCustomers.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Batch Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Batch Performance
            </CardTitle>
            <CardDescription>Profit and revenue by batch</CardDescription>
          </CardHeader>
          <CardContent>
            {batchPerformance.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No batches yet</p>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Batch</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Profit</TableHead>
                      <TableHead className="text-right">Margin</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batchPerformance.slice(0, 5).map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{batch.name}</span>
                            {batch.isBalanced && (
                              <Badge variant="secondary" className="text-xs">Balanced</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">₦{batch.revenue.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-primary">₦{batch.profit.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{batch.profitMargin.toFixed(1)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Top Customers
            </CardTitle>
            <CardDescription>By total amount spent</CardDescription>
          </CardHeader>
          <CardContent>
            {topCustomers.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No customer purchases yet</p>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Orders</TableHead>
                      <TableHead className="text-right">Spent</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topCustomers.slice(0, 5).map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell className="text-right">{customer.totalOrders}</TableCell>
                        <TableCell className="text-right text-primary">₦{customer.totalSpent.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <span className={customer.balance > 0 ? "text-destructive" : ""}>
                            ₦{customer.balance.toLocaleString()}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Size Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales by Size</CardTitle>
            <CardDescription>Quantity and revenue breakdown by egg size</CardDescription>
          </CardHeader>
          <CardContent>
            {sizeBreakdown.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No sales data yet</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sizeBreakdown.map((size) => (
                  <div 
                    key={size.name}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">{size.name}</p>
                      <p className="text-sm text-muted-foreground">{size.quantity} units sold</p>
                    </div>
                    <p className="text-lg font-bold text-primary">₦{size.revenue.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
