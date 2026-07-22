"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { getSession } from "@/lib/auth/session";

export interface LoginState {
  error?: string;
}

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Preencha usuário e senha." };
  }

  const usuario = await prisma.usuario.findUnique({ where: { username } });

  const valid =
    usuario?.ativo && (await verifyPassword(password, usuario.passwordHash));

  if (!valid || !usuario) {
    return { error: "Usuário ou senha inválidos." };
  }

  const session = await getSession();
  session.userId = usuario.id;
  session.username = usuario.username;
  session.isLoggedIn = true;
  await session.save();

  redirect("/dashboard");
}
