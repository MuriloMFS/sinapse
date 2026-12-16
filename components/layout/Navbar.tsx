"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain } from "lucide-react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";
import { ThemeToggle } from "./ThemeToggle";
import { AuthMenu } from "./AuthMenu";

const NAV_ITEMS: Array<{ href: string; label: string }> = [
  { href: "/", label: "Jogos" },
  { href: "/profile", label: "Perfil" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <Brain className="h-6 w-6 text-primary" aria-hidden="true" />
          Sinapse
        </Link>

        <nav aria-label="Navegação principal" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150",
                pathname === item.href
                  ? "bg-surface-2 text-foreground"
                  : "text-muted hover:bg-surface-2/60 hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
          <AuthMenu />
        </nav>
      </Container>
    </header>
  );
}
