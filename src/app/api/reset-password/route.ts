import { parseBody } from "@/lib/http";
import { resetPassword, resetPasswordSchema } from "@/modules/auth";

export async function POST(request: Request) {
  const body = await parseBody(request, resetPasswordSchema);
  if ("response" in body) return body.response;

  if (!(await resetPassword(body.data.token, body.data.password))) {
    return Response.json({ error: "invalid_or_expired_token" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
