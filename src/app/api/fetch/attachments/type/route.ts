import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const client = await pool.connect();

  try {
    // Select all attachmentsTypes available
    const attachmentResult = await client.query(
      "SELECT id, name FROM attachment_types",
    );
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
