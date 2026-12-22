
import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params;

  if (!userId || !/^\d+$/.test(userId)) {
    return NextResponse.json(
      { error: "Invalid userId" },
      { status: 400 },
    );
  }

  const client = await pool.connect();

  try {
    const result = await client.query(
      "SELECT username, admin, since FROM users WHERE id = $1",
      [userId],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      user: {
        username: result.rows[0].username,
        admin: result.rows[0].admin,
        since: result.rows[0].since,
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
