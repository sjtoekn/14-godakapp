import { parseBody } from "@/lib/http";
import { tokenSchema, verifyEmail } from "@/modules/auth";

export async function POST(request: Request) {
  const body = await parseBody(request, tokenSchema);
  if ("response" in body) return body.response;

  if (!(await verifyEmail(body.data.token))) {
    return Response.json({ error: "invalid_or_expired_token" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
