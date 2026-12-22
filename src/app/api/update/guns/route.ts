import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function PUT(request: Request) {
  const client = await pool.connect();
  try {
    // Define inputs
    const { id, name, tier_id, type_id /* game_id */ } = await request.json();

    // Check for input
    if (!id || !name || !tier_id || !type_id /* || !game_id */) {
      return NextResponse.json(
        { error: "Invalid input", returnedStatus: 400 },
        { status: 400 },
      );
    }

    // Query for editing guns
    const result = await client.query(
      `UPDATE guns
       SET 
        name = $2,
        tier_id = $3,
        type_id = $4
       WHERE id = $1
       RETURNING id, name, tier_id, type_id`,
      [id, name, tier_id, type_id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Guns not found" }, { status: 404 });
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
