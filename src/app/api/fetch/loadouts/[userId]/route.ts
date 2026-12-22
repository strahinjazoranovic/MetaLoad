import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: number }> },
) {
  const { userId } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  // Query for fetching loadouts based on userId for the profile page
  try {
    const { rows } = await pool.query(
      `
      SELECT
        l.id AS id,
        l.username AS username,
        l.user_id AS user_id,
        l.usability AS usability,
        g.id AS gun_id,
        g.name AS gun_name,
        gty.name AS gun_type,
        g.image_url AS image_url,
        gm.game AS game_name,
        a.id AS attachment_id,
        a.name AS attachment_name,
        at.name AS attachment_type
      FROM loadouts AS l
      JOIN loadout_guns AS lg
        ON lg.loadout_id = l.id
      JOIN guns AS g
        ON g.id = lg.gun_id
      JOIN gun_types AS gty
        ON gty.id = g.type_id
      JOIN games AS gm
        ON gm.id = g.game
      LEFT JOIN loadout_attachments AS la
        ON la.loadout_id = l.id
        AND la.gun_id = g.id
      LEFT JOIN attachments AS a
        ON a.id = la.attachment_id
      LEFT JOIN attachment_types AS at
        ON at.id = a.type_id
      WHERE l.user_id = $1
      ORDER BY l.id;
      `,
      [userId],
    );

    const loadouts = new Map();

    for (const row of rows) {
      if (!loadouts.has(row.id)) {
        loadouts.set(row.id, {
          id: row.id,
          user_id: row.user_id,
          username: row.username,
          gun_name: row.gun_name,
          gun_type: row.gun_type,
          game_name: row.game_name,
          image_url: row.image_url,
          usability: row.usability,
          attachments: [],
        });
      }

      if (row.attachment_id !== null) {
        loadouts.get(row.id).attachments.push({
          id: row.attachment_id,
          name: row.attachment_name,
          type: row.attachment_type,
        });
      }
    }

    return NextResponse.json(Array.from(loadouts.values()));
  } catch (error) {
    console.error("Error fetching loadouts:", error);

    return NextResponse.json(
      { error: "Failed to fetch loadouts" },
      { status: 500 },
    );
  }
}
