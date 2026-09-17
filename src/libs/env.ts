import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_ENV_VARS = ['MONGO_URL', 'SECRET_TOKEN', 'SESSION_SECRET'] as const;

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
}

validateEnv();

export const mongoUrl = process.env.MONGO_URL!;
export const sessionSecret = process.env.SESSION_SECRET!;
export const port = Number(process.env.PORT) || 3003;
