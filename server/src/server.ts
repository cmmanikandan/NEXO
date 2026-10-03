import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {
  // ignore
}

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { apiLimiter } from './middleware/rateLimit';
import { setupSocketHandlers } from './socket/socketHandler';
import { matchmaker } from './matchmaking/redisMatchmaker';
import { ServerToClientEvents, ClientToServerEvents } from '@shared/types';

// Routes
import profileRoutes from './routes/profileRoutes';
import friendsRoutes from './routes/friendsRoutes';
import chatsRoutes from './routes/chatsRoutes';
import safetyRoutes from './routes/safetyRoutes';
import notificationsRoutes from './routes/notificationsRoutes';
import termsRoutes from './routes/termsRoutes';

const app = express();
const server = http.createServer(app);

// Security & Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/$/, '');
    const allowed = [
      config.clientUrl?.replace(/\/$/, ''),
      'https://nexo-join.vercel.app',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ].filter(Boolean);

    if (allowed.includes(cleanOrigin) || /^https:\/\/.*\.vercel\.app$/.test(cleanOrigin)) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Apply rate limiter to /api
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'RCONNECT Real-Time Server',
    tagline: 'Meet Random. Connect Real.',
    online: matchmaker.getOnlineCount(),
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api', profileRoutes);
app.use('/api', friendsRoutes);
app.use('/api', chatsRoutes);
app.use('/api', safetyRoutes);
app.use('/api', notificationsRoutes);
app.use('/api', termsRoutes);

// Socket.IO Server Setup
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: (origin, callback) => {
      callback(null, true);
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 30000,
  pingInterval: 15000,
});

setupSocketHandlers(io);

// 404 Handler for API
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

server.listen(config.port, () => {
  console.log(`===============================================`);
  console.log(`🚀 NEXO Server running on http://localhost:${config.port}`);
  console.log(`⚡ Mode: ${config.nodeEnv}`);
  console.log(`👥 Initial Online Count: ${matchmaker.getOnlineCount()}`);
  console.log(`===============================================`);
});

export default app;
