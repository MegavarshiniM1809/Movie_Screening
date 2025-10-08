import { Router } from 'express';
import { body, validationResult, param, query } from 'express-validator';
import { Submission } from '../models/Submission.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  authenticate,
  [query('status').optional().isIn(['pending','approved','rejected'])],
  async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.status) filter.status = req.query.status;
      
      // If user is movie team, only show their submissions
      if (req.user && req.user.role === 'movie_team') {
        filter.submittedBy = req.user.id;
      }
      
      const items = await Submission.find(filter).populate('submittedBy', 'email teamName').sort({ createdAt: -1 });
      res.json(items);
    } catch (err) { next(err); }
  }
);

router.post(
  '/',
  authenticate,
  [
    body('title').isString().trim().notEmpty(),
    body('director').isString().trim().notEmpty(),
    body('genre').isString().trim().notEmpty(),
    body('duration').isInt({ min: 1 }).toInt(),
    body('description').optional().isString(),
    body('requestedDate').optional().isISO8601().toDate()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      // Only movie teams can submit movies
      if (req.user.role !== 'movie_team') {
        return res.status(403).json({ message: 'Only movie teams can submit movies' });
      }
      
      const submissionData = {
        ...req.body,
        submittedBy: req.user.id,
        teamName: req.user.teamName
      };
      
      const created = await Submission.create(submissionData);
      res.status(201).json(created);
    } catch (err) { next(err); }
  }
);

export default router;

// Admin actions
router.patch(
  '/:id/approve',
  authenticate,
  requireAdmin,
  [param('id').isString()],
  async (req, res, next) => {
    try {
      const updated = await Submission.findByIdAndUpdate(
        req.params.id,
        { status: 'approved' },
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Not found' });
      res.json(updated);
    } catch (err) { next(err); }
  }
);

router.patch(
  '/:id/reject',
  authenticate,
  requireAdmin,
  [
    param('id').isString(),
    body('rejectionReason').optional().isString().trim()
  ],
  async (req, res, next) => {
    try {
      const updateData = { status: 'rejected' };
      if (req.body.rejectionReason) {
        updateData.rejectionReason = req.body.rejectionReason;
      }
      
      const updated = await Submission.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Not found' });
      res.json(updated);
    } catch (err) { next(err); }
  }
);
