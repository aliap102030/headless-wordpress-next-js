import { cookies } from "next/headers";
import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function GET() {
  const jar = await cookies();
  const token = jar.get("danehland_auth")?.value;

  if (!token) {
    return Response.json({ message: "برای مشاهده سفارش‌ها وارد شوید." }, { status: 401 });
  }

  const result = await wpRest("/orders", { token });

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  return Response.json(result.data);
}

export async function POST(request) {
  const jar = await cookies();
  const token = jar.get("danehland_auth")?.value;

  if (!token) {
    return Response.json(
      { message: "برای ثبت سفارش وارد شوید." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const result = await wpRest("/orders", { method: "POST", token, body });

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  return Response.json(result.data);
}
