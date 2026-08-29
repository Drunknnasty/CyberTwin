import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

let client: S3Client | null = null;

function getClient(): S3Client | null {
  if (client) return client;
  if (!process.env.S3_ACCESS_KEY_ID || !process.env.S3_SECRET_ACCESS_KEY || !process.env.S3_BUCKET) {
    return null;
  }
  client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });
  return client;
}

/**
 * Uploads a generated report to S3-compatible storage and returns its public
 * URL, or null if storage isn't configured. The report API route always
 * returns the file directly to the browser regardless of this — this is an
 * optional archive path for teams that want reports retained centrally
 * (see README → Customization guide → "Archiving reports to S3").
 */
export async function archiveReport(key: string, content: string): Promise<string | null> {
  const s3 = getClient();
  if (!s3 || !process.env.S3_BUCKET) return null;

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        Body: content,
        ContentType: "text/markdown; charset=utf-8",
      })
    );
    const base = process.env.S3_PUBLIC_URL || `https://${process.env.S3_BUCKET}.s3.amazonaws.com`;
    return `${base}/${key}`;
  } catch (err) {
    console.error("[storage] failed to archive report:", err);
    return null;
  }
}
