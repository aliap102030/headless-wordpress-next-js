import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function GET(request) {
  const url = new URL(request.url);
  const order = url.searchParams.get("order") || "";
  const key = url.searchParams.get("key") || "";

  if (!order || !key) {
    return Response.json({ message: "اطلاعات سفارش کامل نیست." }, { status: 400 });
  }

  const result = await wpRest(
    `/order-status?order=${encodeURIComponent(order)}&key=${encodeURIComponent(key)}`
  );

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 400 }
    );
  }

  return Response.json(result.data);
}
