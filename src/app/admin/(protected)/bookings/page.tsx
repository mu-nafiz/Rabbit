import { redirect } from "next/navigation";
import { AdminBookingsClient } from "@/components/admin/AdminBookingsClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/auth/auth";
import { listBookingsPaginated } from "@/lib/google-sheets/repository";
import { toAdminView } from "@/types/booking";

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await requireAdminSession();
  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  const sp = await searchParams;
  const page = Number(sp.page || "1") || 1;
  let result = { items: [] as Awaited<ReturnType<typeof listBookingsPaginated>>["items"], page: 1, totalPages: 1, total: 0 };
  try {
    result = await listBookingsPaginated(page, 50);
  } catch {
    // Graceful fallback when storage is unavailable
  }

  return (
    <AdminShell adminEmail={session.user.email}>
      <AdminBookingsClient
        bookings={result.items.map(toAdminView)}
        pagination={{
          page: result.page,
          totalPages: result.totalPages,
          total: result.total,
        }}
      />
    </AdminShell>
  );
}
