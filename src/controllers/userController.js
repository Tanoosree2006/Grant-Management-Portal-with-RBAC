const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function assignRole(req, res, next) {
  try {
    const { userId } = req.params;
    const { roleName } = req.body;
    const validRoles = ['ADMIN', 'GRANTOR', 'GRANTEE'];
    if (!validRoles.includes(roleName)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role: roleName },
    });
    res.json({ success: true, data: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

module.exports = { assignRole };
