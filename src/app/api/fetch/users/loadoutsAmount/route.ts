import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    // Count the loadouts that are made by the user
    const result = await pool.query(
      "SELECT COUNT(*)::int AS count FROM loadouts WHERE user_id = $1",
      [userId],
    );

    return NextResponse.json({
      count: result.rows[0].count,
    });
  } catch (error) {
    console.error("Loadouts API error:", error);

    return NextResponse.json(
      { error: "Failed to fetch loadouts" },
      { status: 500 },
    );
  }
}
