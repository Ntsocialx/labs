import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../lib/env.js';
import { store } from '../services/store.js';
import { bcryptCompare, bcryptHash } from '../services/cryptoUtils.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const RegisterSchema = z.object({
  email: z.string().email('Invalid TUT email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.enum(['STUDENT', 'LAB_TUTOR', 'LAB_TECHNICIAN', 'ADMIN']).default('STUDENT'),
  studentNumber: z.string().optional(),
  staffNumber: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// POST /api/v1/auth/register
authRouter.post('/register', (req: Request, res: Response): void => {
  const result = RegisterSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
    return;
  }

  const { email, password, firstName, lastName, role, studentNumber, staffNumber } = result.data;

  const existing = store.getUserByEmail(email);
  if (existing) {
    res.status(409).json({ error: { message: 'User with this email already exists' } });
    return;
  }

  const passwordHash = bcryptHash(password);
  const user = store.createUser({
    email,
    passwordHash,
    firstName,
    lastName,
    role,
    studentNumber: studentNumber || null,
    staffNumber: staffNumber || null,
  });

  const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

  res.status(201).json({
    message: 'User registered successfully',
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      studentNumber: user.studentNumber,
      staffNumber: user.staffNumber,
    },
  });
});

// POST /api/v1/auth/login
authRouter.post('/login', (req: Request, res: Response): void => {
  const result = LoginSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
    return;
  }

  const { email, password } = result.data;
  const user = store.getUserByEmail(email);

  if (!user || !bcryptCompare(password, user.passwordHash)) {
    res.status(401).json({ error: { message: 'Invalid credentials' } });
    return;
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

  res.json({
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      studentNumber: user.studentNumber,
      staffNumber: user.staffNumber,
    },
  });
});

// GET /api/v1/auth/me
authRouter.get('/me', requireAuth, (req: Request, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ error: { message: 'Not authenticated' } });
    return;
  }

  const user = store.getUserById(req.user.id);
  if (!user) {
    res.status(404).json({ error: { message: 'User not found' } });
    return;
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      studentNumber: user.studentNumber,
      staffNumber: user.staffNumber,
    },
  });
});
