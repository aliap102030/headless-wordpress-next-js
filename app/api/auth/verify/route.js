import { cookies } from "next/headers";
import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

const COOKIE = "danehland_auth";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const mobile = String(body.mobile || "").trim();
  const code = String(body.code || "").trim();

  if (!mobile || !code) {
    return Response.json(
      { message: "شماره موبایل و کد را وارد کنید." },
      { status: 400 }
    );
  }

  const result = await wpRest("/otp/verify", {
    method: "POST",
    body: { mobile, code },
  });

  if (!result.ok || !result.data?.token) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  const jar = await cookies();
  jar.set(COOKIE, result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });

  return Response.json({ ok: true, user: result.data.user });
}
