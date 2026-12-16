import type { AuthUser } from "@/types/database";

const AUTH_EVENT = "bt-auth-change";

export interface AuthResponse {
  user?: AuthUser;
  error?: string;
}

export function notifyAuthChange(user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AuthUser | null>(AUTH_EVENT, { detail: user })
  );
}

export function onAuthChange(
  listener: (user: AuthUser | null) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<AuthUser | null>;
    listener(custom.detail ?? null);
  };
  window.addEventListener(AUTH_EVENT, handler);
  return () => window.removeEventListener(AUTH_EVENT, handler);
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: AuthUser | null };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function loginWithPassword(
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as AuthResponse;
  if (res.ok && data.user) {
    notifyAuthChange(data.user);
    return { user: data.user };
  }
  return { error: data.error ?? "Não foi possível entrar." };
}

export async function registerAccount(
  username: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ username, email, password }),
  });
  const data = (await res.json()) as AuthResponse;
  if (res.ok && data.user) {
    notifyAuthChange(data.user);
    return { user: data.user };
  }
  return { error: data.error ?? "Não foi possível criar a conta." };
}

export async function logoutAccount(): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
  }).catch(() => {});
  notifyAuthChange(null);
}
