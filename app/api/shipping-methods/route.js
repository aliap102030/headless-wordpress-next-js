import { wpRest } from "@/lib/wp-rest";

export async function GET() {
  const result = await wpRest("/shipping-methods", { revalidate: 120 });
  if (!result.ok) {
    return Response.json({ methods: [] }, { status: 200 });
  }
  return Response.json(result.data);
}
