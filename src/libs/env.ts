import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_ENV_VARS = ['MONGO_URL', 'SECRET_TOKEN', 'SESSION_SECRET'] as const;

export const isProduction = process.env.NODE_ENV === 'production';

function validateEnv(): void {
    for (const name of REQUIRED_ENV_VARS) {
        if (!process.env[name]) {
            throw new Error(`Missing required environment variable: ${name}`);
        }
    }

    const mongoUrl = process.env.MONGO_URL!;
    if (!mongoUrl.startsWith('mongodb://') && !mongoUrl.startsWith('mongodb+srv://')) {
        throw new Error(
            'Invalid MONGO_URL: connection string must start with mongodb:// or mongodb+srv://'
        );
    }

    if (isProduction && !process.env.CLIENT_URL) {
        throw new Error('Missing required environment variable: CLIENT_URL (production)');
    }
}

validateEnv();

export const mongoUrl = process.env.MONGO_URL!;
export const sessionSecret = process.env.SESSION_SECRET!;
export const port = Number(process.env.PORT) || 3003;
export const clientUrl = process.env.CLIENT_URL ?? 'http://localhost:3000';
/** Optional: public origin of this backend, which serves the EJS admin pages at /admin */
export const adminUrl = process.env.ADMIN_URL ?? '';

const LOCAL_DEV_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000'];

function normalizeOrigin(value: string): string {
    return value.trim().replace(/\/+$/, '');
}

const configuredOrigins = [clientUrl, adminUrl].map(normalizeOrigin).filter(Boolean);

export const allowedOrigins: string[] = isProduction
    ? configuredOrigins
    : [...configuredOrigins, ...LOCAL_DEV_ORIGINS];
