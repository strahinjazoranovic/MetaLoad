// Check the user section for an jwt web token

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  // If there is no token return false auth and give 401 status
  if (!token) {
    return Response.json({ authenticated: false }, { status: 401 });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!);

    return Response.json({
      authenticated: true,
      user: payload,
    });
  } catch {
    return Response.json({ authenticated: false }, { status: 401 });
  }
}
