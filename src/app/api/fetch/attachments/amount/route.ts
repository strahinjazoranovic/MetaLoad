import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const client = await pool.connect();

  try {
    // Select all guns and show in numbers for the admin dashboard
    const attachmentResult = await client.query("SELECT COUNT(*) FROM attachments");

    const attachment = attachmentResult.rows;

    return NextResponse.json(attachment);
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
