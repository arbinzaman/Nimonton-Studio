import 'express';

declare global {
  namespace Express {
    interface Request {
      owner?: {
        id: string;
        email: string;
        name: string;
      };
      sessionId?: string;
    }
  }
}

export {};
