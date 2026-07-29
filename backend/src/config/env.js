const dotenv = require('dotenv');
const { z } = require('zod');

const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().default(4000),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number().default(4000),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().default('school_receipt_system'),
  DB_SSL: z.preprocess((val) => val === 'true', z.boolean()).default(false),
  DB_SSL_REJECT_UNAUTHORIZED: z.preprocess((val) => val === 'true', z.boolean()).default(false),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('1d'),
  DEFAULT_ADMIN_USERNAME: z.string().default('admin'),
  DEFAULT_ADMIN_PASSWORD: z.string().min(8).default('admin123'),
  SCHOOL_NAME: z.string().default('School Financial Receipt System'),
  SCHOOL_TAGLINE: z.string().default('Receipts and salary management'),
  SCHOOL_LOGO_TEXT: z.string().default('SFRS'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  RESEND_API_KEY: z.string().optional().default('re_dummy_api_key_value'),
  EMAIL_FROM: z.string().optional().default('noreply@example.com'),
  
  // Payment Gateway Optional Settings
  PAYMENT_PROVIDER: z.string().optional().default('Razorpay'),
  RAZORPAY_KEY_ID: z.string().optional().default('rzp_test_dummy_key_id'),
  RAZORPAY_KEY_SECRET: z.string().optional().default('rzp_test_dummy_key_secret'),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default('whsec_dummy_webhook_secret'),
  STRIPE_SECRET_KEY: z.string().optional().default('sk_test_dummy_stripe_secret'),
  STRIPE_WEBHOOK_SECRET: z.string().optional().default('whsec_dummy_stripe_webhook_secret'),

  // Email SMTP Optional Settings
  SMTP_HOST: z.string().optional().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_SECURE: z.preprocess((val) => val === 'true', z.boolean()).optional().default(false),

  // SMS & WhatsApp Optional Settings
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_PHONE_NUMBER: z.string().optional().default(''),
  TWILIO_WHATSAPP_NUMBER: z.string().optional().default('')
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
    database: parsed.data.DB_NAME,
    ssl: parsed.data.DB_SSL,
    sslRejectUnauthorized: parsed.data.DB_SSL_REJECT_UNAUTHORIZED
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
    from: parsed.data.EMAIL_FROM,
    smtpHost: parsed.data.SMTP_HOST,
    smtpPort: parsed.data.SMTP_PORT,
    smtpUser: parsed.data.SMTP_USER,
    smtpPass: parsed.data.SMTP_PASS,
    smtpSecure: parsed.data.SMTP_SECURE
  },
  payment: {
    provider: parsed.data.PAYMENT_PROVIDER,
    razorpayKeyId: parsed.data.RAZORPAY_KEY_ID,
    razorpayKeySecret: parsed.data.RAZORPAY_KEY_SECRET,
    razorpayWebhookSecret: parsed.data.RAZORPAY_WEBHOOK_SECRET,
    stripeSecretKey: parsed.data.STRIPE_SECRET_KEY,
    stripeWebhookSecret: parsed.data.STRIPE_WEBHOOK_SECRET
  },
  notifications: {
    twilioSid: parsed.data.TWILIO_ACCOUNT_SID,
    twilioToken: parsed.data.TWILIO_AUTH_TOKEN,
    twilioPhone: parsed.data.TWILIO_PHONE_NUMBER,
    twilioWhatsapp: parsed.data.TWILIO_WHATSAPP_NUMBER
  },
  frontendUrl: parsed.data.FRONTEND_URL
};

module.exports = { config };