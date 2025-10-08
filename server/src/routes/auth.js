import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const router = Router();

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 6 }),
    body('role').isIn(['user', 'movie_team', 'admin']),
    body('adminInvite').optional().isString(),
    body('teamName').optional().isString().trim(),
    body('contactInfo').optional().isString().trim()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const exists = await User.findOne({ email: req.body.email });
      if (exists) return res.status(400).json({ message: 'Email already registered' });

      let role = req.body.role || 'user';
      let teamName = req.body.teamName;
      let contactInfo = req.body.contactInfo;

      // Validate admin role
      if (role === 'admin') {
        if (!req.body.adminInvite || req.body.adminInvite !== (process.env.ADMIN_INVITE || '')) {
          return res.status(403).json({ message: 'Invalid admin invite code' });
        }
      }
      
      // Validate movie team role
      if (role === 'movie_team') {
        if (!teamName) {
          return res.status(400).json({ message: 'Team name required for movie team registration' });
        }
      }

      const user = await User.create({ 
        email: req.body.email, 
        password: req.body.password, 
        role,
        teamName,
        contactInfo
      });
      
      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '7d' }
      );
      res.status(201).json({ 
        token, 
        user: { 
          id: user._id, 
          email: user.email, 
          role: user.role,
          teamName: user.teamName,
          contactInfo: user.contactInfo
        } 
      });
    } catch (err) { next(err); }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const user = await User.findOne({ email: req.body.email });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      const valid = await user.comparePassword(req.body.password);
      if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '7d' }
      );
      res.json({ 
        token, 
        user: { 
          id: user._id, 
          email: user.email, 
          role: user.role,
          teamName: user.teamName,
          contactInfo: user.contactInfo
        } 
      });
    } catch (err) { next(err); }
  }
);

export default router;
