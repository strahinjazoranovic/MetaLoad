// This file is used to register a new user and return a JWT token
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

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 },
      );
    }

    // Check if account already exists
    const existingUser = await client.query(
      "SELECT id FROM users WHERE username = $1",
      [username],
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        {
          error: "Account already exists",
          returnedStatus: 409,
        },
        { status: 409 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const userResult = await client.query(
      `
        INSERT INTO users (username, password, admin)
        VALUES ($1, $2, $3)
        RETURNING id, username, admin
      `,
      [username, hashedPassword, false],
    );

    const user = userResult.rows[0];

    // Create JWT token
    const token = jwt.sign(
      {
        username: user.username,
        admin: user.admin,
        id: user.id,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "24h",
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
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
        returnedStatus: 500,
      },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
