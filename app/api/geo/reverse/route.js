import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const lat = params.get("lat");
  const lng = params.get("lng");

  if (!lat || !lng) {
    return Response.json(
      { message: "مختصات نقطه انتخاب نشده است." },
      { status: 400 }
    );
  }

  const result = await wpRest(
    `/geo/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
  );

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 502 }
    );
  }

  return Response.json(result.data);
}
