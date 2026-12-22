import 'express';

declare global {
  namespace Express {
    interface Request {
      owner?: {
        id: string;
        email: string;
        name: string;
        phone?: string | null;
        role: 'admin' | 'user';
      };
      sessionId?: string;
    }
  }
}

export {};
