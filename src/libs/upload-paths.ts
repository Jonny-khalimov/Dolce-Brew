import path from 'path';
import { isProduction } from './env';

/** Repository root (works when running from src/ or dist/). */
export const projectRoot = path.resolve(__dirname, '..', '..');

const LOCAL_DEV_UPLOAD_ROOT = path.join(projectRoot, 'uploads');

function resolveUploadRoot(): string {
    const raw = process.env.UPLOAD_ROOT?.trim();

    if (!raw) {
        return LOCAL_DEV_UPLOAD_ROOT;
    }

    if (path.isAbsolute(raw)) {
        return path.resolve(raw);
    }

    return path.resolve(projectRoot, raw);
}

export const uploadRoot = resolveUploadRoot();

/** Tracked seed assets copied into UPLOAD_ROOT on startup when missing. */
export const seedUploadsDir = path.join(projectRoot, 'seed-uploads');

export const UPLOAD_SUBDIRS = ['products', 'members'] as const;

export type UploadSubdir = (typeof UPLOAD_SUBDIRS)[number];

export function uploadSubdir(name: UploadSubdir | string): string {
    return path.join(uploadRoot, name);
}

/** Convert an on-disk path under UPLOAD_ROOT to a public URL path stored in MongoDB. */
export function toPublicUploadPath(filePath: string): string {
    const rel = path.relative(uploadRoot, filePath).replace(/\\/g, '/');
    return '/uploads/' + rel;
}

export function validateUploadRoot(): void {
    if (!isProduction) {
        return;
    }

    const raw = process.env.UPLOAD_ROOT?.trim();
    if (!raw) {
        throw new Error(
            'Missing required environment variable: UPLOAD_ROOT (production)'
        );
    }

    if (!path.isAbsolute(raw)) {
        throw new Error(
            'Invalid UPLOAD_ROOT: production value must be an absolute filesystem path'
        );
    }
}

validateUploadRoot();
