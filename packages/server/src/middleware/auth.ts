import { Request, Response, NextFunction } from 'express';
import { nanoid } from 'nanoid';
import { getDatabase } from '../db/client.js';

const SESSION_COOKIE_NAME = 'session_id';
const SESSION_EXPIRY_HOURS = 24;

export interface AuthenticatedRequest extends Request {
  sessionId: string;
}

export function sessionMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const db = getDatabase();
  let sessionId = req.cookies[SESSION_COOKIE_NAME];

  try {
    // Check if session exists and is valid
    if (sessionId) {
      const result = db.exec(
        'SELECT * FROM sessions WHERE id = ? AND expires_at > datetime("now")',
        [sessionId]
      );

      if (result.length > 0 && result[0].values.length > 0) {
        // Update last accessed time
        db.run('UPDATE sessions SET last_accessed_at = datetime("now") WHERE id = ?', [
          sessionId,
        ]);

        (req as AuthenticatedRequest).sessionId = sessionId;
        next();
        return;
      }
    }

    // Create new session
    sessionId = nanoid();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + SESSION_EXPIRY_HOURS);

    db.run('INSERT INTO sessions (id, expires_at) VALUES (?, ?)', [
      sessionId,
      expiresAt.toISOString(),
    ]);

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_EXPIRY_HOURS * 60 * 60 * 1000,
    });

    (req as AuthenticatedRequest).sessionId = sessionId;
    next();
  } catch (error) {
    console.error('Session middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Session management failed',
    });
  }
}

export function requireSession(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.sessionId) {
    res.status(401).json({
      success: false,
      error: 'Session required',
    });
    return;
  }
  next();
}
