const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');

// Admin Routes
const adminAuthRoutes = require('./routes/admin/authRoutes');
const adminDashboardRoutes = require('./routes/admin/dashboardRoutes');
const adminUserRoutes = require('./routes/admin/userRoutes');
const adminListingRoutes = require('./routes/admin/listingRoutes');
const adminRequestRoutes = require('./routes/admin/requestRoutes');
const adminShopRoutes = require('./routes/admin/shopRoutes');
const adminCategoryRoutes = require('./routes/admin/categoryRoutes');
const adminReportRoutes = require('./routes/admin/reportRoutes');

// Public Routes
const publicAuthRoutes = require('./routes/public/publicAuthRoutes');
const publicListingRoutes = require('./routes/public/publicListingRoutes');
const publicShopRoutes = require('./routes/public/publicShopRoutes');
const publicUserRoutes = require('./routes/public/publicUserRoutes');
const publicCategoryRoutes = require('./routes/public/publicCategoryRoutes');
const publicUploadRoutes  = require('./routes/public/uploadRoutes');
const publicRequestRoutes = require('./routes/public/requestRoutes');
const publicNotificationRoutes = require('./routes/public/notificationRoutes');

const { errorHandler } = require('./middleware/errorMiddleware');
const { notFound } = require('./middleware/notFoundMiddleware');

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.set('trust proxy', 1); // required for req.ip behind proxies
app.use(helmet());

// ── CORS ─────────────────────────────────────────────────────────────────────
// In development: allow ANY localhost origin (any port) so Vite's auto-port
//   selection never causes a CORS block.
// In production: strictly allow only ADMIN_FRONTEND_URL.
const corsOrigin = (origin, callback) => {
  const isDev = process.env.NODE_ENV !== 'production';

  // Allow requests with no origin (e.g. curl, Postman, server-to-server)
  if (!origin) return callback(null, true);

  // Development: accept any localhost or 127.0.0.1 origin on any port
  if (isDev && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return callback(null, true);
  }

  // Production: allow configured frontend URL and peerpick domains
  const allowedProductionOrigins = [
    process.env.ADMIN_FRONTEND_URL,
    'http://peerpick.in',
    'https://peerpick.in',
    'http://www.peerpick.in',
    'https://www.peerpick.in',
    'https://peer-pick.vercel.app',
    'http://peer-pick.vercel.app'
  ];

  if (allowedProductionOrigins.includes(origin)) {
    return callback(null, true);
  }

  callback(new Error(`CORS: origin '${origin}' is not allowed.`));
};

app.use(
  cors({
    origin: corsOrigin,
    credentials: true, // required for HttpOnly cookie to be sent
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── Static files (for local uploads) ──────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Request logging ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Campus Market Admin API is running.' });
});

// ── Admin API Routes ──────────────────────────────────────────────────────────
const ADMIN_API = '/api/admin';

app.use(`${ADMIN_API}/auth`, adminAuthRoutes);
app.use(`${ADMIN_API}/dashboard`, adminDashboardRoutes);
app.use(`${ADMIN_API}/users`, adminUserRoutes);
app.use(`${ADMIN_API}/listings`, adminListingRoutes);
app.use(`${ADMIN_API}/requests`, adminRequestRoutes);
app.use(`${ADMIN_API}/shops`, adminShopRoutes);
app.use(`${ADMIN_API}/categories`, adminCategoryRoutes);
app.use(`${ADMIN_API}/reports`, adminReportRoutes);

// ── Public API Routes ─────────────────────────────────────────────────────────
const PUBLIC_API = '/api/v1';

app.use(`${PUBLIC_API}/auth`, publicAuthRoutes);
app.use(`${PUBLIC_API}/listings`, publicListingRoutes);
app.use(`${PUBLIC_API}/shops`, publicShopRoutes);
app.use(`${PUBLIC_API}/users`, publicUserRoutes);
app.use(`${PUBLIC_API}/categories`, publicCategoryRoutes);
app.use(`${PUBLIC_API}/upload`,   publicUploadRoutes);
app.use(`${PUBLIC_API}/requests`, publicRequestRoutes);
app.use(`${PUBLIC_API}/notifications`, publicNotificationRoutes);

// ── 404 & Error Handlers (must be last) ──────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
