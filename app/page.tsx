"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { Dashboard } from "@/components/dashboard"
import { NotificationsPage } from "@/components/notifications-page"
import { ReportsPage } from "@/components/reports-page"
import { CustomersPage } from "@/components/customers-page"
import { ProfilesPage } from "@/components/profiles-page"
import { LoginPage } from "@/components/login-page"
import { useAuthStore } from "@/lib/auth-store"
import type { TabType } from "@/lib/types"

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const { isAuthenticated, isSuperAdmin } = useAuthStore()

  const handleNotificationsClick = () => {
    setActiveTab("notifications")
  }

  const handleProfileClick = () => {
    if (isSuperAdmin()) {
      setActiveTab("profiles")
    }
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header onNotificationsClick={handleNotificationsClick} onProfileClick={handleProfileClick} />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "notifications" && <NotificationsPage />}
        {activeTab === "reports" && <ReportsPage />}
        {activeTab === "customers" && <CustomersPage />}
        {activeTab === "profiles" && <ProfilesPage />}
      </main>
    </div>
  )
}
