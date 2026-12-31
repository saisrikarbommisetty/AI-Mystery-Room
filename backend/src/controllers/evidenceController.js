const Mystery = require('../models/Mystery');
const Evidence = require('../models/Evidence');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

async function getMysteryEvidence(req, res, next) {
  try {
    const { id } = req.params;
    const { type, search, page = 1, limit = 50 } = req.query;

    const mysteryExists = await Mystery.exists({ _id: id });
    if (!mysteryExists) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    const filter = { mysteryId: id };
    const allowedTypes = ['whatsapp', 'image', 'cctv', 'document', 'witness_statement'];
    if (type && allowedTypes.includes(type)) {
      filter.evidenceType = type;
    }

    if (search && String(search).trim().length > 0) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { relatedSuspectNames: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
    const skip = (pageNum - 1) * limitNum;

    // Never expose isCritical or significanceNote to client before accusation
    const [evidence, total] = await Promise.all([
      Evidence.find(filter)
        .select('-isCritical -significanceNote')
        .sort({ discoveryOrder: 1, createdAt: 1 })
        .skip(skip)
        .limit(limitNum),
      Evidence.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      evidence,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMysteryEvidence,
};
