
import express from 'express';
import cookieParser from 'cookie-parser';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import listingRouter from './routes/listing.route.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ikrash Real Estate API is running.',
  });
});

app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/listing', listingRouter);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested page or resource was not found.',
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  console.error('Server Error:', err);

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? 'Something went wrong. Please try again later.'
        : err.message || 'Request failed.',
  });
});

export default app;
