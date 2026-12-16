import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";
import { createAuthSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Preencha e-mail e senha." },
        { status: 400 }
      );
    }

    const result = await dbQuery<{
      id: string;
      email: string;
      username: string;
      password_hash: string;
    }>(
      `SELECT id, email, username, password_hash
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [email]
    );

    const row = result.rows[0];
    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json(
        { error: "E-mail ou senha inválidos." },
        { status: 401 }
      );
    }

    await createAuthSession(row.id);

    return NextResponse.json({
      user: { id: row.id, email: row.email, username: row.username },
    });
  } catch (err) {
    console.error("[auth/login]", err);
    return NextResponse.json(
      { error: "Erro interno ao entrar." },
      { status: 500 }
    );
  }
}
