const { PrismaClient } = require('@prisma/client');
const { assignRole } = require('../src/controllers/userController');

jest.mock('@prisma/client', () => {
  const user = {
    update: jest.fn(),
  };

  return {
    PrismaClient: jest.fn(() => ({ user })),
  };
});

describe('userController', () => {
  let prisma;
  let req;
  let res;
  let next;

  beforeEach(() => {
    prisma = new PrismaClient();
    req = {
      params: { userId: 'user-1' },
      body: { roleName: 'GRANTOR' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test('rejects invalid roles', async () => {
    req.body.roleName = 'VIEWER';

    await assignRole(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid role',
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  test('assigns a valid role to the target user', async () => {
    prisma.user.update.mockResolvedValue({
      id: 'user-1',
      email: 'grantor@example.com',
      role: 'GRANTOR',
    });

    await assignRole(req, res, next);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { role: 'GRANTOR' },
    });
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        id: 'user-1',
        email: 'grantor@example.com',
        role: 'GRANTOR',
      },
    });
  });

  test('passes database errors to the error handler', async () => {
    const error = new Error('database unavailable');
    prisma.user.update.mockRejectedValue(error);

    await assignRole(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
