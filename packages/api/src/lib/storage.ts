import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";

function createS3Client(): S3Client {
  const endpoint = process.env["S3_ENDPOINT"];
  const bucketEndpoint = process.env["BUCKET_ENDPOINT"];

  if (endpoint) {
    // Local dev — MinIO
    return new S3Client({
      endpoint,
      forcePathStyle: true,
      region: "us-east-1",
      credentials: {
        accessKeyId: process.env["BUCKET_ACCESS_KEY_ID"] ?? "minioadmin",
        secretAccessKey:
          process.env["BUCKET_SECRET_ACCESS_KEY"] ?? "minioadmin",
      },
    });
  }

  // Staging / Prod — Railway Bucket (Tigris)
  return new S3Client({
    endpoint: bucketEndpoint ?? "https://storage.railway.app",
    forcePathStyle: false,
    region: "auto",
    credentials: {
      accessKeyId: process.env["BUCKET_ACCESS_KEY_ID"] ?? "",
      secretAccessKey: process.env["BUCKET_SECRET_ACCESS_KEY"] ?? "",
    },
  });
}

const s3 = createS3Client();
const BUCKET = process.env["BUCKET_NAME"] ?? "app-uploads";

export async function uploadFile(
  buffer: Buffer,
  filename: string,
  mimetype: string
): Promise<string> {
  const resized = await sharp(buffer)
    .resize({ width: 1400, withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: filename,
      Body: resized,
      ContentType: mimetype,
    })
  );

  return filename;
}

export async function getPresignedUrl(
  filename: string,
  ttlSeconds = 86400
): Promise<string> {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: filename });
  return getSignedUrl(s3, command, { expiresIn: ttlSeconds });
}
