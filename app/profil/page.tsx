import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function ProfilePage({ searchParams }: { searchParams: { yeni?: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  redirect(`/kullanici/${user.id}${searchParams.yeni ? "?yeni=1" : ""}`);
}
