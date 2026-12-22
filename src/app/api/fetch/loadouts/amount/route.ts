import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const client = await pool.connect();

  try {
    // Select all loadouts and show in numbers for the admin dashboard overview
    const loadResult = await client.query("SELECT COUNT(*) FROM loadouts");
    const load = loadResult.rows;

    return NextResponse.json(load);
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
