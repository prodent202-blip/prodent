import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { AdminDashboardCards } from '@/components/admin/admin-dashboard-cards'
import { getAdminDashboardStats } from '@/lib/supabase/admin-queries'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats()

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Dashboard"
        description="Manage your product catalog, categories, and site settings."
      />

      <AdminDashboardCards stats={stats} />
    </div>
  )
}
