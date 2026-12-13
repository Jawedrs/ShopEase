import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, signToken, type AuthedRequest } from '../middleware/auth';
import type { Store, User } from '../types';

const publicUser = (u: User) => ({ id: u.id, name: u.name, email: u.email });

const registerBody = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6),
});
const loginBody = registerBody.pick({ email: true, password: true });

export function authRoutes(store: Store) {
  const r = Router();

  r.post('/register', async (req, res) => {
    const parsed = registerBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
    const { name, email, password } = parsed.data;
    if (await store.findUserByEmail(email)) return res.status(409).json({ message: 'Email already registered' });
    const user = await store.createUser({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
  });

  r.post('/login', async (req, res) => {
    const parsed = loginBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password' });
    const user = await store.findUserByEmail(parsed.data.email);
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }
    res.json({ token: signToken(user.id), user: publicUser(user) });
  });

  r.get('/me', requireAuth, async (req: AuthedRequest, res) => {
    const user = await store.findUserById(req.userId!);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(publicUser(user));
  });

  r.post('/push-token', requireAuth, async (req: AuthedRequest, res) => {
    const token = String(req.body?.token ?? '');
    if (!token) return res.status(400).json({ message: 'token is required' });
    await store.setPushToken(req.userId!, token);
    res.json({ ok: true });
  });

  return r;
}
