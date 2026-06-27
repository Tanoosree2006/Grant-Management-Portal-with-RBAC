const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getMyApplications(req, res, next) {
  try {
    const query = { userId: req.user.role === 'GRANTEE' ? req.user.id : undefined };
    const applications = await prisma.application.findMany({
      where: query,
      include: { grant: true, user: true },
    });
    res.json({ success: true, data: applications });
  } catch (error) {
    next(error);
  }
}

async function getApplicationById(req, res, next) {
  try {
    const { id } = req.params;
    const application = await prisma.application.findUnique({
      where: { id },
      include: { grant: true, user: true },
    });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    if (req.user.role === 'GRANTEE' && application.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (req.user.role === 'GRANTOR' && application.grant.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    res.json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
}

module.exports = { getMyApplications, getApplicationById };
