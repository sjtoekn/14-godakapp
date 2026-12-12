import { registerSchema, registerUser, EmailTakenError } from "@/modules/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "validation",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      { status: 400 },
    );
  }

  try {
    const user = await registerUser(parsed.data);
    return Response.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (e) {
    if (e instanceof EmailTakenError) {
      return Response.json({ error: "email_taken" }, { status: 409 });
    }
    console.error("register failed", e);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
