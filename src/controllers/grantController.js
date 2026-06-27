const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createGrant(req, res, next) {
  try {
    const { title, description, amount, deadline } = req.body;
    if (!title || !description || !amount || !deadline) {
      return res.status(400).json({ success: false, message: 'Missing required grant fields' });
    }
    const grant = await prisma.grant.create({
      data: {
        title,
        description,
        amount: parseFloat(amount),
        deadline: new Date(deadline),
        ownerId: req.user.id,
      },
    });
    res.status(201).json({ success: true, data: grant });
  } catch (error) {
    next(error);
  }
}

async function getAllGrants(req, res, next) {
  try {
    const grants = await prisma.grant.findMany({ include: { owner: true } });
    res.json({ success: true, data: grants });
  } catch (error) {
    next(error);
  }
}

async function getGrantById(req, res, next) {
  try {
    const { id } = req.params;
    const grant = await prisma.grant.findUnique({ where: { id }, include: { owner: true } });
    if (!grant) {
      return res.status(404).json({ success: false, message: 'Grant not found' });
    }
    res.json({ success: true, data: grant });
  } catch (error) {
    next(error);
  }
}

async function updateGrant(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.grant.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Grant not found' });
    }
    if (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const { title, description, amount, deadline } = req.body;
    const grant = await prisma.grant.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        description: description ?? existing.description,
        amount: amount !== undefined ? parseFloat(amount) : existing.amount,
        deadline: deadline ? new Date(deadline) : existing.deadline,
      },
    });
    res.json({ success: true, data: grant });
  } catch (error) {
    next(error);
  }
}

async function deleteGrant(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.grant.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Grant not found' });
    }
    if (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    await prisma.grant.delete({ where: { id } });
    res.json({ success: true, message: 'Grant deleted' });
  } catch (error) {
    next(error);
  }
}

async function applyForGrant(req, res, next) {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const grant = await prisma.grant.findUnique({ where: { id } });
    if (!grant) {
      return res.status(404).json({ success: false, message: 'Grant not found' });
    }
    const existing = await prisma.application.findFirst({
      where: { userId: req.user.id, grantId: id },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Application already exists' });
    }
    const application = await prisma.application.create({
      data: {
        userId: req.user.id,
        grantId: id,
        message: message || '',
      },
    });
    res.status(201).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
}

async function getGrantApplications(req, res, next) {
  try {
    const { id } = req.params;
    const grant = await prisma.grant.findUnique({ where: { id } });
    if (!grant) {
      return res.status(404).json({ success: false, message: 'Grant not found' });
    }
    if (req.user.role !== 'ADMIN' && grant.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const applications = await prisma.application.findMany({
      where: { grantId: id },
      include: { user: true, grant: true },
    });
    res.json({ success: true, data: applications });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createGrant,
  getAllGrants,
  getGrantById,
  updateGrant,
  deleteGrant,
  applyForGrant,
  getGrantApplications,
};
