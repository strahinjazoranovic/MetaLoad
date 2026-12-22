import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function GET(request: Request) {
  const client = await pool.connect();

  try {
    // Fetch all guns with no created_by tag attached
    const getGunsQuery = `
      SELECT
        guns.id,
        guns.name,
        guns.created_at,
        guns.image_url,
        games.game AS game,
        tiers.title AS tier,
        gun_types.name AS type
      FROM guns
      JOIN games ON guns.game = games.id
      JOIN gun_types ON guns.type_id = gun_types.id
      JOIN tiers ON guns.tier_id = tiers.id
    `;

    const { rows: guns } = await client.query(getGunsQuery);

    // Return all guns as-is
    return NextResponse.json(guns);
  } catch (err) {
    console.error("ERROR: API - ", (err as Error).message);
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
