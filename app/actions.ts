"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  redirect("/login");
}

export async function startScanAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return { authorized: false };
    }

    return { authorized: true };
  } catch (e) {
    /* handle error */
    console.error(e);
    return { authorized: false };
  }
}
