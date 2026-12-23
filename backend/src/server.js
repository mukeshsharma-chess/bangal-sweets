import dotenv from 'dotenv';
dotenv.config({ path: new URL('../../.env', import.meta.url) });
import express from 'express';
import cors from 'cors';
import database from './config/database.js';
import healthRouter from './routes/health.js';
import faqsRouter from './routes/faqs.js';
import offeringsRouter from './routes/offerings.js';
import sweetsRouter from './routes/sweets.js';
import namkeenRouter from './routes/namkeen.js';
import bannersRouter from './routes/banners.js';

const app = express();
const allowedOrigins = new Set([
  'http://localhost:3000',
  'https://bangal-sweets.vercel.app',
  ...(process.env.FRONTEND_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean),
]);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
}));
app.use(express.json({ limit: '2mb' }));
app.use('/api/health', healthRouter);
app.use('/api/faqs', faqsRouter);
app.use('/api/offerings', offeringsRouter);
app.use('/api/sweets', sweetsRouter);
app.use('/api/namkeen', namkeenRouter);
app.use('/api/banners', bannersRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
try {
  await database.authenticate();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exitCode = 1;
}
