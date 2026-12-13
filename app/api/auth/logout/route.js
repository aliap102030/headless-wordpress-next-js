import { cookies } from "next/headers";
import { wpRest } from "@/lib/wp-rest";

export async function POST() {
  const jar = await cookies();
  const token = jar.get("danehland_auth")?.value;

  if (token) {
    await wpRest("/logout", { method: "POST", token });
  }

  jar.delete("danehland_auth");

  return Response.json({ ok: true });
}
