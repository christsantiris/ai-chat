import { verifyToken } from "@clerk/backend";

export interface VerifiedAuthResult {
  userId: string;
  sessionId?: string;
}

export async function verifyRequestAuth(
  request: Request
): Promise<VerifiedAuthResult | Response> {
  const secretKey = process.env.CLERK_SECRET_KEY?.trim();
  const jwtKey = process.env.CLERK_JWT_KEY?.trim();

  if (!secretKey && !jwtKey) {
    return Response.json(
      {
        error:
          "Missing CLERK_SECRET_KEY on the server. Add CLERK_SECRET_KEY to .env.local and restart the dev server.",
      },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("Authorization");
  const match = authHeader?.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    return Response.json(
      { error: "Unauthorized: Missing authentication token." },
      { status: 401 }
    );
  }

  try {
    const payload = await verifyToken(token, {
      secretKey,
      jwtKey,
    });

    if (!payload.sub) {
      return Response.json(
        { error: "Unauthorized: Token is missing subject claim." },
        { status: 401 }
      );
    }

    return {
      userId: payload.sub,
      sessionId: typeof payload.sid === "string" ? payload.sid : undefined,
    };
  } catch (error) {
    console.warn("[server-auth] Clerk token verification failed:", error);
    return Response.json(
      { error: "Unauthorized: Invalid or expired session token." },
      { status: 401 }
    );
  }
}
