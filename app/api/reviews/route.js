import { cookies } from "next/headers";
import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function GET(request) {
  const productId = new URL(request.url).searchParams.get("product_id") || "";
  const result = await wpRest(`/reviews?product_id=${encodeURIComponent(productId)}`, {
    revalidate: 60,
  });

  if (!result.ok) {
    return Response.json({ reviews: [] });
  }

  return Response.json({ reviews: result.data.reviews || [] });
}

export async function POST(request) {
  const jar = await cookies();
  const token = jar.get("danehland_auth")?.value;

  if (!token) {
    return Response.json(
      { message: "برای ثبت نظر وارد شوید." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const result = await wpRest("/reviews", { method: "POST", token, body });

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  return Response.json(result.data);
}
