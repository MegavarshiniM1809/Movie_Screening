import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { Booking } from '../models/Booking.js';
import { Screening } from '../models/Screening.js';
import mongoose from 'mongoose';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const items = await Booking.find().populate('screening').sort({ createdAt: -1 });
    res.json(items);
  } catch (err) { next(err); }
});

router.post(
  '/',
  [
    body('screening').isString().notEmpty(),
    body('userName').isString().trim().notEmpty(),
    body('userEmail').isEmail().normalizeEmail(),
    body('seatsCount').isInt({ min: 1 }).toInt()
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const session = await mongoose.startSession();
      let created;
      await session.withTransaction(async () => {
        const screening = await Screening.findById(req.body.screening).session(session).exec();
        if (!screening) throw Object.assign(new Error('Screening not found'), { status: 404 });

        const available = screening.seatsTotal - screening.seatsBooked;
        if (req.body.seatsCount > available) {
          throw Object.assign(new Error(`Only ${available} seats available`), { status: 400 });
        }

        created = await Booking.create([{ ...req.body }], { session });
        screening.seatsBooked += req.body.seatsCount;
        await screening.save({ session });
      });
      session.endSession();
      res.status(201).json(created?.[0]);
    } catch (err) { next(err); }
  }
);

export default router;
