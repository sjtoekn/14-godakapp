import { parseBody } from "@/lib/http";
import { emailOnlySchema, requestPasswordReset } from "@/modules/auth";

// Always answers 200 so it cannot be used to discover which emails are registered.
export async function POST(request: Request) {
  const body = await parseBody(request, emailOnlySchema);
  if ("response" in body) return body.response;

  await requestPasswordReset(body.data.email);
  return Response.json({ ok: true });
}
