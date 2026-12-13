import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const mobile = String(body.mobile || "").trim();

  if (!mobile) {
    return Response.json({ message: "شماره موبایل را وارد کنید." }, { status: 400 });
  }

  const result = await wpRest("/otp/send", {
    method: "POST",
    body: { mobile },
  });

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  return Response.json({ ok: true });
}
