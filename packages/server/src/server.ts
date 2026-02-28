import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { initDatabase, closeDatabase, stopAutoSave } from './db/client.js';
import { sessionMiddleware } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Initialize database (async)
await initDatabase();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(sessionMiddleware);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
import characterRoutes from './routes/character.js';
app.use('/api/character', characterRoutes);

// TODO: Add in future phases
// app.use('/api/dungeon', dungeonRoutes);
// app.use('/api/item', itemRoutes);
// app.use('/api/shop', shopRoutes);
// app.use('/api/town', townRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\nSIGTERM received. Closing server...');
  server.close(() => {
    stopAutoSave();
    closeDatabase();
    console.log('✓ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received. Closing server...');
  server.close(() => {
    stopAutoSave();
    closeDatabase();
    console.log('✓ Server closed');
    process.exit(0);
  });
});

export default app;
