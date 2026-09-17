import fs from 'fs';
import path from 'path';
import {
    seedUploadsDir,
    UPLOAD_SUBDIRS,
    uploadRoot,
    uploadSubdir,
} from './upload-paths';

function ensureUploadDirectories(): void {
    fs.mkdirSync(uploadRoot, { recursive: true });

    for (const subdir of UPLOAD_SUBDIRS) {
        fs.mkdirSync(uploadSubdir(subdir), { recursive: true });
    }
}

function collectFiles(dir: string, baseDir: string): string[] {
    if (!fs.existsSync(dir)) {
        return [];
    }

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files: string[] = [];

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...collectFiles(fullPath, baseDir));
        } else if (entry.isFile()) {
            files.push(path.relative(baseDir, fullPath));
        }
    }

    return files;
}

function seedUploadFiles(): { copied: number; skipped: number; seedTotal: number } {
    let copied = 0;
    let skipped = 0;

    const seedFiles = collectFiles(seedUploadsDir, seedUploadsDir);

    for (const relPath of seedFiles) {
        const src = path.join(seedUploadsDir, relPath);
        const dest = path.join(uploadRoot, relPath);

        if (fs.existsSync(dest)) {
            skipped += 1;
            continue;
        }

        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
        copied += 1;
    }

    return { copied, skipped, seedTotal: seedFiles.length };
}

export function initializeUploads(): void {
    ensureUploadDirectories();

    const { copied, skipped, seedTotal } = seedUploadFiles();

    console.log(
        `Upload storage ready at ${uploadRoot} (seed: ${seedTotal} files, copied ${copied}, skipped ${skipped})`
    );
}
