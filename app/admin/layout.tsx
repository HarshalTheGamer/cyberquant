import { redirect } from "next/navigation";
import { Shell } from "../../components/layout/Shell";
import { getSessionUser } from "../../server/auth/session";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  return (
    <Shell area="admin" user={user} areaLabel="Admin">
      {children}
    </Shell>
  );
}
