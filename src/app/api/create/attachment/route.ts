import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function POST(request: Request) {
  const client = await pool.connect();

  try {
    const { name, type_id } = await request.json();

    // Basic validation
    if (!name || !type_id) {
      return NextResponse.json(
        { error: "Name and type are required" },
        { status: 400 },
      );
    }

    // Optional: prevent duplicates
    const existing = await client.query(
      "SELECT id FROM attachments WHERE name = $1 AND type_id = $2",
      [name, type_id],
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Attachment already exists" },
        { status: 409 },
      );
    }

    // Insert attachment
    const result = await client.query(
      "INSERT INTO attachments (name, type_id) VALUES ($1, $2) RETURNING id",
      [name, type_id],
    );

    return NextResponse.json({
      success: true,
      id: result.rows[0].id,
    });
  } catch (err) {
    console.error("ERROR:", (err as Error).message);
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
