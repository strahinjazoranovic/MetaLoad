import { NextResponse } from "next/server";
import { Pool } from "pg";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export async function POST(request: Request) {
  const client = await pool.connect();

  try {
    const { username, password } = await request.json();

    // Basic validation
    if (!username || !password) {
      return NextResponse.json(
        {
          error: "Username and password are required",
        },
        { status: 400 },
      );
    }

    // Find user
    const userResult = await client.query(
      "SELECT id, username, password, admin FROM users WHERE username = $1",
      [username],
    );

    // Don't reveal whether the username exists
    if (userResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Invalid username or password",
        },
        { status: 401 },
      );
    }

    const user = userResult.rows[0];

    // Compare password with stored bcrypt hash
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return NextResponse.json(
        {
          error: "Invalid username or password",
        },
        { status: 401 },
      );
    }

    // Create JWT with 7d length
    const token = jwt.sign(
      {
        username: user.username,
        admin: user.admin,
        id: user.id,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "7d",
      },
    );

    // Set JWT as HTTP-only cookie
    const response = NextResponse.json({
      userId: user.id,
      username: user.username,
      userAdmin: user.admin,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);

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
