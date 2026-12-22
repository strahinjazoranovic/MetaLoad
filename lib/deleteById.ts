import { NextResponse } from "next/server";
import pool from "@/../lib/dbConnecetion";

const allowedTables = ["guns", "attachments", "loadouts"] as const;

type AllowedTable = (typeof allowedTables)[number];

export async function deleteById(request: Request, table: AllowedTable) {
  let client;

  try {
    const { id } = await request.json();

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    if (!allowedTables.includes(table)) {
      return NextResponse.json({ error: "Invalid table" }, { status: 400 });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    // Handle attachment deletion as this requires an different approach than other tables
    if (table === "attachments") {
      await client.query(
        `DELETE FROM loadout_attachments WHERE attachment_id = $1`,
        [id],
      );
    }

    // Delete the requested record
    const result = await client.query(`DELETE FROM ${table} WHERE id = $1`, [
      id,
    ]);

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    await client.query("COMMIT");

    return NextResponse.json({ success: true });
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("ERROR: API -", (err as Error).message);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  } finally {
    client?.release();
  }
}
