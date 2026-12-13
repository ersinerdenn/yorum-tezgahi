import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  redirect(`/kullanici/${user.id}`);
}
