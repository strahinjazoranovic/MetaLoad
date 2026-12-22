import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function POST(request: Request) {
  let client;

  try {
    client = await pool.connect();
    const {
      gun_id,
      loadout_id,
      user_id,
      attachments = [],
      username,
      usability,
    } = await request.json();

    // Remove duplicate attachment IDs and sort them
    const sortedAttachments = [...new Set(attachments)].sort(
      (a, b) => Number(a) - Number(b),
    );

    await client.query("BEGIN");

    // Prevent simultaneous submissions from creating duplicates
    await client.query(
      `SELECT pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))`,
      [user_id, gun_id],
    );

    // Check whether an identical loadout already exists
    const duplicateQuery = await client.query(
      `
      SELECT l.id
      FROM loadouts l
      JOIN loadout_guns lg
        ON lg.loadout_id = l.id
      LEFT JOIN loadout_attachments la
        ON la.loadout_id = l.id
        AND la.gun_id = lg.gun_id
      WHERE l.user_id = $1
        AND lg.gun_id = $2
        AND l.id IS DISTINCT FROM $4
      GROUP BY l.id
      HAVING
        COALESCE(
          ARRAY_AGG(DISTINCT la.attachment_id ORDER BY la.attachment_id)
            FILTER (WHERE la.attachment_id IS NOT NULL),
          '{}'::int[]
        ) = ARRAY(
          SELECT DISTINCT unnest($3::int[])
          ORDER BY 1
        )
      LIMIT 1
      `,
      [user_id, gun_id, sortedAttachments, loadout_id || null],
    );

    // If the exact loadout already exists rollback and show this message
    if (duplicateQuery.rows.length > 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        {
          success: false,
          error: "This exact loadout already exists.",
        },
        { status: 409 },
      );
    }

    let currentLoadoutId = loadout_id;
    if (!currentLoadoutId) {
      const loadoutQuery = await client.query(
        `
        INSERT INTO loadouts
          (gun_id, user_id, created_at, username, usability)
        VALUES ($1, $2, NOW(), $3, $4)
        RETURNING id
        `,
        [gun_id, user_id, username, usability],
      );

      currentLoadoutId = loadoutQuery.rows[0].id;
    }

    // Insert the gun into the loadout.
    await client.query(
      `
      INSERT INTO loadout_guns (loadout_id, gun_id)
      VALUES ($1, $2)
      `,
      [currentLoadoutId, gun_id],
    );

    // Insert attachments.
    for (const attachment_id of sortedAttachments) {
      await client.query(
        `
        INSERT INTO guns_attachments (gun_id, attachment_id)
        VALUES ($1, $2)
        ON CONFLICT (gun_id, attachment_id) DO NOTHING
        `,
        [gun_id, attachment_id],
      );

      await client.query(
        `
        INSERT INTO loadout_attachments
          (loadout_id, gun_id, attachment_id)
        VALUES ($1, $2, $3)
        `,
        [currentLoadoutId, gun_id, attachment_id],
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      loadout_id: currentLoadoutId,
    });
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("ERROR: API -", (err as Error).message);

    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  } finally {
    client?.release();
  }
}
