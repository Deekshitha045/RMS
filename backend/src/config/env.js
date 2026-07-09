const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config();

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().default(4000),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number().default(4000),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().default('school_receipt_system'),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('1d'),
  DEFAULT_ADMIN_USERNAME: z.string().default('admin'),
  DEFAULT_ADMIN_PASSWORD: z.string().min(8).default('admin123'),
  SCHOOL_NAME: z.string().default('School Financial Receipt System'),
  SCHOOL_TAGLINE: z.string().default('Receipts and salary management'),
  SCHOOL_LOGO_TEXT: z.string().default('SFRS'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string()
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment configuration:\n${issues.join('\n')}`);
}

const config = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  db: {
    host: parsed.data.DB_HOST,
    port: parsed.data.DB_PORT,
    user: parsed.data.DB_USER,
    password: parsed.data.DB_PASSWORD,
    database: parsed.data.DB_NAME
  },
  jwt: {
    secret: parsed.data.JWT_SECRET,
    expiresIn: parsed.data.JWT_EXPIRES_IN
  },
  school: {
    name: parsed.data.SCHOOL_NAME,
    tagline: parsed.data.SCHOOL_TAGLINE,
    logoText: parsed.data.SCHOOL_LOGO_TEXT
  },
  admin: {
    username: parsed.data.DEFAULT_ADMIN_USERNAME,
    password: parsed.data.DEFAULT_ADMIN_PASSWORD,
    email: parsed.data.DEFAULT_ADMIN_USERNAME // Using username as email
  },
  mail: {
    resendApiKey: parsed.data.RESEND_API_KEY,
    from: parsed.data.EMAIL_FROM
  },
  frontendUrl: parsed.data.FRONTEND_URL
};

module.exports = { config };