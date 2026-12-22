import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

export async function PUT(request: Request) {
  const client = await pool.connect();

  try {
    const { id, usability, attachments } = await request.json();

    // Validate inputs
    // Check for input
    if (!id || !usability || !attachments) {
      return NextResponse.json(
        { error: "Invalid input", returnedStatus: 400 },
        { status: 400 },
      );
    }

    // Remove duplicate attachment IDs
    const uniqueAttachments = [...new Set(attachments)];

    await client.query("BEGIN");

    // Get the loadout and lock it during the update
    const loadout = await client.query(
      `SELECT id, gun_id
       FROM loadouts
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (loadout.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json({ error: "Loadout not found" }, { status: 404 });
    }

    const gunId = loadout.rows[0].gun_id;

    // Check whether all attachments belong to this gun
    const validAttachments = await client.query(
      `SELECT attachment_id
       FROM guns_attachments
       WHERE gun_id = $1
       AND attachment_id = ANY($2::int[])`,
      [gunId, uniqueAttachments],
    );

    if (validAttachments.rowCount !== uniqueAttachments.length) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { error: "One or more attachments are not compatible with this gun" },
        { status: 400 },
      );
    }

    // Update loadout information
    await client.query(
      `UPDATE loadouts
       SET usability = $2
       WHERE id = $1`,
      [id, usability],
    );

    // Delete existing attachment associations
    await client.query(
      `DELETE FROM loadout_attachments
       WHERE loadout_id = $1`,
      [id],
    );

    // Insert the new attachment associations
    if (uniqueAttachments.length > 0) {
      await client.query(
        `INSERT INTO loadout_attachments
         (loadout_id, gun_id, attachment_id)
         SELECT $1, $2, attachment_id
         FROM unnest($3::int[]) AS attachment_id`,
        [id, gunId, uniqueAttachments],
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      id,
      attachments: uniqueAttachments,
    });
  } catch (err) {
    await client.query("ROLLBACK");

    console.error("ERROR: API - ", (err as Error).message);

    return NextResponse.json(
      {
        error: (err as Error).message,
        returnedStatus: 500,
      },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
