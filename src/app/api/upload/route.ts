import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    // If there is no file or the type is string return error
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Validate file size (5 MB maximum)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File is too large" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
      "application/pdf",
    ];

    // If the file is not in allowed types send error message
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "File type not allowed" },
        { status: 400 },
      );
    }

    // Generate a safe unique filename
    const extension = path.extname(file.name).toLowerCase();
    const filename = `${crypto.randomUUID()}${extension}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");

    await fs.mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    await fs.writeFile(path.join(uploadDir, filename), buffer, { flag: "wx" });

    return NextResponse.json({
      success: true,
      image_url: `/uploads/${filename}`,
      filename,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
