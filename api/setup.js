
import { neon } from "@neondatabase/serverless";
import { timingSafeEqual } from "node:crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.STUDYNOVA_SETUP_SECRET;
  const provided = req.headers["x-setup-secret"];

  if (!expected || typeof provided !== "string") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const a = Buffer.from(expected);
  const b = Buffer.from(provided);

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);

    await sql`
      CREATE TABLE IF NOT EXISTS students (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS purchases (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        purchased_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(student_id, subject)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS progress (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        chapter TEXT NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(student_id, subject, chapter)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS test_results (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        test_name TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        completed_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    return res.status(200).json({
      status: "success",
      message: "StudyNova tables created"
    });

  } catch (error) {
    console.error("StudyNova setup failed:", error.message);
    return res.status(500).json({ error: "Database setup failed" });
  }
}

