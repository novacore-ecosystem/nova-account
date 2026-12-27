import { type NextRequest } from "next/server";

import { accountAcceptInvitation } from "@/shared/auth/server/account-auth.adapter";
import { resolveAuthMode, serverEnv } from "@/shared/lib/env";

interface AcceptBody {
  identifier?: string;
  code?: string;
  password?: string;
  tenantClientKey?: string;
}

const failure = (message: string, status: number) =>
  Response.json({ success: false, message }, { status });

/** Accepts an invitation; no session is created, the person signs in after */
export async function POST(request: NextRequest): Promise<Response> {
  const body = (await request.json().catch(() => null)) as AcceptBody | null;
  const identifier = body?.identifier ?? "";
  const code = body?.code ?? "";
  const password = body?.password ?? "";
  if (!identifier || !code || !password)
    return failure("Enter the email, code and password", 400);
  if (resolveAuthMode() === "mock")
    return failure("Invitations need the account service", 400);

  const pickedKey = (body?.tenantClientKey ?? "").trim();
  const error = await accountAcceptInvitation(
    { identifier, code, password },
    pickedKey || undefined);
  if (error) return failure(error.error, error.status);

  return Response.json({ success: true, data: {} });
}
