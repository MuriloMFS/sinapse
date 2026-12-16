"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, UserCircle2 } from "lucide-react";
import type { AuthUser } from "@/types/database";
import {
  fetchCurrentUser,
  logoutAccount,
  onAuthChange,
} from "@/lib/auth-client";

export function AuthMenu() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchCurrentUser().then((current) => {
      if (!active) return;
      setUser(current);
      setReady(true);
    });
    const unsubscribe = onAuthChange((nextUser) => {
      setUser(nextUser);
      setReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await logoutAccount();
    router.push("/");
    router.refresh();
  };

  // Evita salto de layout enquanto a sessão carrega.
  if (!ready) return <div className="h-9 w-20" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Entrar
      </Link>
    );
  }

  const name = user.username || user.email || "Usuário";

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/profile"
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        title={name}
      >
        <UserCircle2 className="h-6 w-6" aria-hidden="true" />
        <span className="hidden max-w-32 truncate sm:inline">{name}</span>
      </Link>
      <button
        type="button"
        onClick={signOut}
        aria-label="Sair da conta"
        className="rounded-xl p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
