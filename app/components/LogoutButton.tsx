"use client";
import { useRouter } from "next/navigation";
export default function LogoutButton() {
  const router = useRouter();
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }
  return (<button onClick={logout} className="rounded bg-surface px-4 py-2 font-medium text-ink border border-ink hover:bg-amberSoft transition-shadow focus-ring">Çıkış yap</button>);
}
