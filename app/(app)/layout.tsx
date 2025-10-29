import { Navbar } from "@/components/nav/navbar"
import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-dvh w-full">
        <AppSidebar className="hidden md:flex" />
        <SidebarInset className="bg-background flex flex-1 min-h-0 flex-col">
          <Navbar />
          <div className="flex-1 overflow-auto">
            <div className="flex items-center gap-3 px-4 pt-6 md:hidden lg:px-6">
              <SidebarTrigger className="-ml-2" />
              <span className="text-sm font-medium text-muted-foreground">Menu</span>
            </div>
            <div className="w-full px-4 py-6 lg:px-6 lg:py-8">
              {children}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}


