import type { ReactNode } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import DashboardShell from "@/components/DashboardShell";

export default function MyReportsLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  );
}
