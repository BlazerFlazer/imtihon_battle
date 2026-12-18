import 'server-only';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ApiError } from '@/lib/api/errors';
import { storageEnv, type StorageEnv } from '@/lib/env.server';
import { RECEIPT_TYPES, type ReceiptMimeType } from '@/lib/shared/payments';

export interface StoredReceipt {
  bytes: Uint8Array;
  contentType: ReceiptMimeType;
}

interface ReceiptStore {
  put(key: string, bytes: Uint8Array, contentType: ReceiptMimeType): Promise<void>;
  get(key: string): Promise<StoredReceipt | null>;
  /** Deletes the given receipts; keys that are already gone are fine. */
  remove(keys: string[]): Promise<void>;
}

/** <userId>/<paymentId>-<random>.<ext> — checked before touching storage, so a key can never escape. */
const KEY_PATTERN = /^[a-z0-9]{10,40}\/[a-z0-9]{10,40}-[a-f0-9]{8,32}\.(jpg|png|webp)$/;

const typeByExtension = Object.fromEntries(
  Object.entries(RECEIPT_TYPES).map(([type, extension]) => [extension, type as ReceiptMimeType]),
) as Record<string, ReceiptMimeType>;

function assertKey(key: string): ReceiptMimeType {
  const match = KEY_PATTERN.exec(key);
  const type = match?.[1] ? typeByExtension[match[1]] : undefined;
  if (!type) throw new Error(`Invalid receipt key: ${key}`);
  return type;
}

/** Private Supabase Storage bucket, reached with the service-role key from the server only. */
function supabaseStore(env: StorageEnv): ReceiptStore {
  const objectUrl = (key: string) =>
    `${env.url}/storage/v1/object/${encodeURIComponent(env.receiptsBucket)}/${key}`;
  const auth = { Authorization: `Bearer ${env.serviceRoleKey}`, apikey: env.serviceRoleKey };
  return {
    async put(key, bytes, contentType) {
      assertKey(key);
      const response = await fetch(objectUrl(key), {
        method: 'POST',
        headers: { ...auth, 'Content-Type': contentType, 'x-upsert': 'false' },
        body: Buffer.from(bytes),
      });
      if (!response.ok) {
        throw new Error(`Receipt upload failed: ${response.status} ${await response.text()}`);
      }
    },
    async get(key) {
      const contentType = assertKey(key);
      const response = await fetch(
        `${env.url}/storage/v1/object/authenticated/${encodeURIComponent(env.receiptsBucket)}/${key}`,
        { headers: auth, cache: 'no-store' },
      );
      if (response.status === 404 || response.status === 400) return null;
      if (!response.ok) throw new Error(`Receipt download failed: ${response.status}`);
      return { bytes: new Uint8Array(await response.arrayBuffer()), contentType };
    },
    async remove(keys) {
      keys.forEach(assertKey);
      if (keys.length === 0) return;
      const response = await fetch(
        `${env.url}/storage/v1/object/${encodeURIComponent(env.receiptsBucket)}`,
        {
          method: 'DELETE',
          headers: { ...auth, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: keys }),
        },
      );
      if (!response.ok) throw new Error(`Receipt removal failed: ${response.status}`);
    },
  };
}

/** Development only: files under .local-storage/ (gitignored). */
function diskStore(root: string): ReceiptStore {
  return {
    async put(key, bytes) {
      assertKey(key);
      const file = path.join(root, key);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, bytes, { flag: 'wx' });
    },
    async get(key) {
      const contentType = assertKey(key);
      try {
        return { bytes: new Uint8Array(await readFile(path.join(root, key))), contentType };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw error;
      }
    },
    async remove(keys) {
      keys.forEach(assertKey);
      await Promise.all(keys.map((key) => rm(path.join(root, key), { force: true })));
    },
  };
}

export function receiptStore(): ReceiptStore {
  const env = storageEnv();
  if (env) return supabaseStore(env);
  if (process.env.NODE_ENV === 'production') throw new ApiError(503, 'SERVER_MISCONFIGURED');
  return diskStore(path.join(process.cwd(), '.local-storage', 'receipts'));
}
