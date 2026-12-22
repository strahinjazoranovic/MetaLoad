import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET() {
  try {
    const { rows } = await pool.query("SELECT * FROM games");

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Games API error:", error);

    return NextResponse.json(
      { error: "Failed to fetch games" },
      { status: 500 },
    );
  }
}
