"use client"

import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { ProfileForm } from "@/components/profile/profile-form"
import { ProfileStats } from "@/components/profile/profile-stats"
import { IntegrationsManager } from "@/components/profile/integrations-manager"
import { AuthGuard } from "@/components/auth/auth-guard"

export default function ProfilePage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <DashboardNav />

        <main className="container py-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-balance">Profile & Settings</h1>
              <p className="text-muted-foreground text-pretty">
                Manage your account information and connected services
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <ProfileForm />
                <ProfileStats />
              </div>

              <div>
                <IntegrationsManager />
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
