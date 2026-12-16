import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";
import { createAuthSession, hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
      username?: unknown;
    };

    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const rawUsername = typeof body.username === "string" ? body.username.trim() : "";

    if (!rawEmail || !rawEmail.includes("@") || rawEmail.length > 160) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 }
      );
    }
    if (password.length < 4 || password.length > 128) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 4 caracteres." },
        { status: 400 }
      );
    }

    const username = (rawUsername || rawEmail.split("@")[0] || "Jogador").slice(0, 60);
    const passwordHash = hashPassword(password);

    const inserted = await dbQuery<{
      id: string;
      email: string;
      username: string;
    }>(
      `INSERT INTO users (email, username, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email, username`,
      [rawEmail, username, passwordHash]
    );

    const user = inserted.rows[0];
    await createAuthSession(user.id);

    return NextResponse.json({ user }, { status: 201 });
  } catch (err: unknown) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "Este e-mail já está cadastrado. Tente entrar na sua conta." },
        { status: 409 }
      );
    }
    console.error("[auth/register]", err);
    return NextResponse.json(
      { error: "Erro interno ao criar a conta." },
      { status: 500 }
    );
  }
}
