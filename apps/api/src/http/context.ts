import type { UserRole } from '@phoenix/shared';

export type SessionUser = {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  locale: string;
  createdAt: Date;
};

export type AppEnv = {
  Variables: {
    requestId: string;
    clientIp: string;
    user: SessionUser | null;
    sessionId: string | null;
  };
};
