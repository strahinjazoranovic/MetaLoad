import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export async function POST(req: Request) {
  const client = await pool.connect();

  try {
    const formData = await req.formData();
    const name = formData.get("name")?.toString() || "";
    const games = formData.get("game")?.toString() || "";
    const tier_id = formData.get("tier_id")?.toString() || "";
    const type_id = formData.get("type_id")?.toString() || "";
    const created_at = formData.get("created_at")?.toString() || "";
    const imageUrlValue = formData.get("image_url");

    const image_url =
      typeof imageUrlValue === "string" ? imageUrlValue.trim() : "";

    // Validate all fields
    if (!name || !games || !tier_id || !image_url || !type_id) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    const parsedTierId = Number(tier_id);

    if (!Number.isInteger(parsedTierId) || parsedTierId <= 0) {
      return NextResponse.json({ error: "Invalid tier ID" }, { status: 400 });
    }

    // Prevent duplicates
    const existing = await client.query(
      "SELECT id FROM guns WHERE name=$1 AND game=$2",
      [name, games],
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Gun already exists" },
        { status: 409 },
      );
    }

    // iamgeUrl is currently missing here and should be added before commit
    const result = await client.query(
      `INSERT INTO guns
      (name, game, tier_id, type_id, image_url, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [name, games, Number(tier_id), Number(type_id), image_url, created_at],
    );

    return NextResponse.json({ success: true, id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
