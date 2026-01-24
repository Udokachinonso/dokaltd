"use client"

import { LayoutDashboard, Bell, BarChart3, Users, UserCog } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/lib/auth-store"
import type { TabType } from "@/lib/types"

interface NavigationProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const baseTabs = [
  { id: "dashboard" as TabType, label: "Dashboard", icon: LayoutDashboard },
  { id: "notifications" as TabType, label: "Notifications", icon: Bell },
  { id: "reports" as TabType, label: "Reports", icon: BarChart3 },
  { id: "customers" as TabType, label: "Customers", icon: Users },
]

const adminTabs = [
  { id: "profiles" as TabType, label: "Profiles", icon: UserCog },
]

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { isSuperAdmin } = useAuthStore()
  const tabs = isSuperAdmin() ? [...baseTabs, ...adminTabs] : baseTabs

  return (
    <nav className="border-b border-border bg-card">
      <div className="flex px-6">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
