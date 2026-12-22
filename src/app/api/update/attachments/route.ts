import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function PUT(request: Request) {
  const client = await pool.connect();
  try {
    // Define inputs
    const { id, name, type_id } = await request.json();

    // Check inputs
    if (!id || !name || !type_id) {
      return NextResponse.json(
        { error: "Invalid input", returnedStatus: 400 },
        { status: 400 },
      );
    }

    // Query
    const result = await client.query(
      `UPDATE attachments 
       SET name = $1,
       type_id = $2
       WHERE id = $3
       RETURNING id, name, type_id`,
      [name, type_id, id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Attachment not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      ...result.rows[0],
    });
  } catch (err) {
    console.error("ERROR: API - ", (err as Error).message);
    return NextResponse.json(
      { error: (err as Error).message, returnedStatus: 500 },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
