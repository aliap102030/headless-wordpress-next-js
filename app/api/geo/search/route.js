import { wpRest, wpErrorMessage } from "@/lib/wp-rest";

export async function GET(request) {
  const query = new URL(request.url).searchParams.get("q") || "";

  const result = await wpRest(`/geo/search?q=${encodeURIComponent(query)}`);

  if (!result.ok) {
    return Response.json(
      { message: wpErrorMessage(result) },
      { status: result.status || 502 }
    );
  }

  return Response.json(result.data);
}
