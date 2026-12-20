import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { nanoid } from 'nanoid';
import { env } from '../config/env.js';
import { Errors } from '../utils/errors.js';

export interface UploadInput {
  buffer: Buffer;
  originalFilename: string;
  mimeType: string;
  folder: 'images' | 'audio';
}

export interface UploadResult {
  url: string;
  storageKey: string;
  storageProvider: 'cloudinary' | 'r2' | 'local';
}

function sanitizeExtension(filename: string, mimeType: string): string {
  const ext = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (ext && ext.length <= 6) return ext;
  if (mimeType === 'audio/mpeg') return '.mp3';
  if (mimeType === 'audio/wav' || mimeType === 'audio/x-wav') return '.wav';
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/webp') return '.webp';
  if (mimeType === 'image/avif') return '.avif';
  return '.jpg';
}

function getR2Client() {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
}

export async function uploadFile(input: UploadInput): Promise<UploadResult> {
  const provider = env.STORAGE_PROVIDER;
  const ext = sanitizeExtension(input.originalFilename, input.mimeType);
  const keyName = `${input.folder}/${Date.now()}-${nanoid(10)}${ext}`;

  if (provider === 'cloudinary') {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw Errors.serviceUnavailable('Cloudinary storage credentials are not configured.');
    }
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });
    const resourceType = input.folder === 'audio' ? 'video' : 'image';
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `nimonton-studio/${input.folder}`,
          resource_type: resourceType,
          public_id: `${Date.now()}-${nanoid(8)}`,
        },
        (error, res) => {
          if (error || !res) return reject(error || new Error('Cloudinary upload failed'));
          resolve({ secure_url: res.secure_url, public_id: res.public_id });
        }
      );
      stream.end(input.buffer);
    });
    return {
      url: result.secure_url,
      storageKey: result.public_id,
      storageProvider: 'cloudinary',
    };
  }

  if (provider === 'r2') {
    if (
      !env.R2_ACCOUNT_ID ||
      !env.R2_ACCESS_KEY_ID ||
      !env.R2_SECRET_ACCESS_KEY ||
      !env.R2_BUCKET_NAME ||
      !env.R2_PUBLIC_URL
    ) {
      throw Errors.serviceUnavailable('Cloudflare R2 storage credentials are not configured.');
    }
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: keyName,
        Body: input.buffer,
        ContentType: input.mimeType,
      })
    );
    const base = env.R2_PUBLIC_URL.replace(/\/+$/, '');
    return {
      url: `${base}/${keyName}`,
      storageKey: keyName,
      storageProvider: 'r2',
    };
  }

  // Local disk storage is strictly restricted to development/testing
  if (env.isProduction) {
    throw Errors.serviceUnavailable(
      'Local disk storage is disabled in production. Configure Cloudinary or Cloudflare R2.'
    );
  }

  const uploadsRoot = path.resolve(process.cwd(), 'uploads');
  const targetPath = path.join(uploadsRoot, keyName);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, input.buffer);

  const base = env.BACKEND_PUBLIC_URL.replace(/\/+$/, '');
  return {
    url: `${base}/uploads/${keyName}`,
    storageKey: keyName,
    storageProvider: 'local',
  };
}

export async function deleteStoredFile(
  storageKey: string | null | undefined,
  storageProvider: string,
  kind: 'images' | 'audio'
) {
  if (!storageKey || storageProvider === 'library') return;

  try {
    if (storageProvider === 'cloudinary' && env.CLOUDINARY_CLOUD_NAME) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
      });
      await cloudinary.uploader.destroy(storageKey, {
        resource_type: kind === 'audio' ? 'video' : 'image',
      });
      return;
    }

    if (storageProvider === 'r2' && env.R2_ACCOUNT_ID && env.R2_BUCKET_NAME) {
      const client = getR2Client();
      await client.send(
        new DeleteObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: storageKey,
        })
      );
      return;
    }

    if (storageProvider === 'local') {
      const safePath = path.resolve(process.cwd(), 'uploads', storageKey);
      const root = path.resolve(process.cwd(), 'uploads');
      if (safePath.startsWith(root)) {
        await fs.unlink(safePath).catch(() => {});
      }
    }
  } catch {
    // Do not block DB cleanup if external file was already removed
  }
}
