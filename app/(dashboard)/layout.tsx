import { Navbar } from "@/components/shared/Navbar"
import { AuthGuard } from "@/components/shared/AuthGuard"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <Navbar />
      <main className="max-w-7xl mx-auto p-4 md:p-6">{children}</main>
    </AuthGuard>
  )
}
