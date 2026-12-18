import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/auth/auth";
import { isGoogleSheetsConfigured, listAllBookings } from "@/lib/google-sheets/repository";
import { toAdminView, type AdminBookingView } from "@/types/booking";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  let bookings: AdminBookingView[] = [];
  let storageWarning: "not_configured" | "connection_error" | null =
    !isGoogleSheetsConfigured() && process.env.NODE_ENV === "production"
      ? "not_configured"
      : null;

  try {
    bookings = (await listAllBookings()).map(toAdminView);
  } catch {
    storageWarning = "connection_error";
  }

  return (
    <AdminShell adminEmail={session.user.email}>
      <AdminDashboardClient bookings={bookings} storageWarning={storageWarning} />
    </AdminShell>
  );
}
