import { Router } from 'express';
import { body, validationResult, query, param } from 'express-validator';
import { Screening } from '../models/Screening.js';
import { Submission } from '../models/Submission.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  [
    query('genre').optional().isString(),
    query('title').optional().isString(),
    query('from').optional().isISO8601(),
    query('to').optional().isISO8601()
  ],
  async (req, res, next) => {
    try {
      const { genre, title, from, to } = req.query;
      const filter = {};
      if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = new Date(from);
        if (to) filter.date.$lte = new Date(to);
      }
      let q = Screening.find(filter).populate('submission');
      const items = await q.sort({ date: 1 }).exec();
      let result = items;
      if (genre) result = result.filter(i => i.submission?.genre?.toLowerCase() === String(genre).toLowerCase());
      if (title) result = result.filter(i => i.submission?.title?.toLowerCase().includes(String(title).toLowerCase()));
      res.json(result);
    } catch (err) { next(err); }
  }
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  [
    body('submission').isString().notEmpty(),
    body('date').isISO8601(),
    body('time').isString().notEmpty(),
    body('venue').isString().notEmpty(),
    body('seatsTotal').optional().isInt({ min: 1 }).toInt()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const sub = await Submission.findById(req.body.submission);
      if (!sub) return res.status(404).json({ message: 'Submission not found' });
      const created = await Screening.create(req.body);
      res.status(201).json(created);
    } catch (err) { next(err); }
  }
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isString()],
  async (req, res, next) => {
    try {
      const del = await Screening.findByIdAndDelete(req.params.id);
      if (!del) return res.status(404).json({ message: 'Not found' });
      res.json({ ok: true });
    } catch (err) { next(err); }
  }
);

export default router;

// Update existing screening
router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  [
    param('id').isString(),
    body('date').optional().isISO8601(),
    body('time').optional().isString().notEmpty(),
    body('venue').optional().isString().notEmpty(),
    body('seatsTotal').optional().isInt({ min: 1 }).toInt()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const update = { ...req.body };
      if (update.date) update.date = new Date(update.date);

      if (update.seatsTotal !== undefined) {
        const existing = await Screening.findById(req.params.id);
        if (!existing) return res.status(404).json({ message: 'Not found' });
        if (update.seatsTotal < existing.seatsBooked) {
          return res.status(400).json({ message: `seatsTotal cannot be less than already booked (${existing.seatsBooked})` });
        }
      }

      const updated = await Screening.findByIdAndUpdate(
        req.params.id,
        update,
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Not found' });
      res.json(updated);
    } catch (err) { next(err); }
  }
);
