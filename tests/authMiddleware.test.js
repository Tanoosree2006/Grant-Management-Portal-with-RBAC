const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../src/middleware/authMiddleware');

jest.mock('jsonwebtoken');
jest.mock('@prisma/client', () => {
  const user = {
    findUnique: jest.fn(),
  };

  return {
    PrismaClient: jest.fn(() => ({ user })),
  };
});

describe('authMiddleware', () => {
  let prisma;
  let req;
  let res;
  let next;

  beforeEach(() => {
    prisma = new PrismaClient();
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    test('rejects requests without a bearer token', async () => {
      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Authorization header missing',
      });
      expect(next).not.toHaveBeenCalled();
    });

    test('loads the authenticated user and calls next', async () => {
      const user = { id: 'user-1', role: 'GRANTEE' };
      req.headers.authorization = 'Bearer valid-token';
      jwt.verify.mockReturnValue({ userId: 'user-1' });
      prisma.user.findUnique.mockResolvedValue(user);

      await authenticate(req, res, next);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', process.env.JWT_SECRET);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(req.user).toBe(user);
      expect(next).toHaveBeenCalled();
    });

    test('rejects tokens for missing users', async () => {
      req.headers.authorization = 'Bearer stale-token';
      jwt.verify.mockReturnValue({ userId: 'missing-user' });
      prisma.user.findUnique.mockResolvedValue(null);

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid token',
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('authorize', () => {
    test('rejects requests without an authenticated user', () => {
      authorize(['ADMIN'])(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Not authenticated',
      });
    });

    test('rejects users outside the allowed roles', () => {
      req.user = { role: 'GRANTEE' };

      authorize(['ADMIN'])(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Forbidden',
      });
    });

    test('allows users with an allowed role', () => {
      req.user = { role: 'ADMIN' };

      authorize(['ADMIN'])(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});
