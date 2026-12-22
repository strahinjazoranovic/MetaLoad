import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const client = await pool.connect();

  try {
    // Select all tiers
    const tierResult = await client.query("SELECT * FROM tiers ORDER BY id");

    const tier = tierResult.rows;

    return NextResponse.json(tier);
  } catch (error) {
    console.error("Fetch error:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
