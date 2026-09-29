import { redirect } from "next/navigation";
import { getSessionUser } from "../server/auth/session";

export default function RootPage() {
  const user = getSessionUser();
  if (!user) redirect("/login");
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}
