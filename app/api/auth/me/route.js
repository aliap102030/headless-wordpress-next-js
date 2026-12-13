import { cookies } from "next/headers";
import { wpRest } from "@/lib/wp-rest";

export async function GET() {
  const jar = await cookies();
  const token = jar.get("danehland_auth")?.value;

  if (!token) {
    return Response.json({ user: null });
  }

  const result = await wpRest("/me", { token });

  if (!result.ok) {
    return Response.json({ user: null });
  }

  return Response.json({ user: result.data.user });
}
