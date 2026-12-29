import { neon } from "@neondatabase/serverless";

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const result = await sql`SELECT NOW() AS database_time`;

    return res.status(200).json({
      status: "healthy",
      database: "connected",
      time: result[0].database_time
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    return res.status(500).json({
      status: "error",
      database: "not connected"
    });
  }
}
