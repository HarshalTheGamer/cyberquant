import { redirect } from "next/navigation";
import { Shell } from "../../components/layout/Shell";
import { getSessionUser } from "../../server/auth/session";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const user = getSessionUser();
  if (!user) redirect("/login");

  return (
    <Shell area="user" user={user} areaLabel="User">
      {children}
    </Shell>
  );
}
