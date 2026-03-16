import { prisma } from '../../config/db.js';
import { config } from '../../config/index.js';
import { authService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { AppError } from '../../middleware/errorHandler.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: config.cookieMaxAge,
};

function parseBody(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const first = result.error.flatten().fieldErrors;
    const msg = Object.values(first).flat().join('; ') || 'Validation failed';
    throw new AppError(400, msg);
  }
  return result.data;
}

function setTokenCookie(res, token) {
  res.cookie(config.cookieName, token, cookieOptions);
}

export const authController = {
  async register(req, res) {
    const data = parseBody(registerSchema, req.body);
    const result = await authService.register(data);
    setTokenCookie(res, result.token);
    res.status(201).json(result);
  },

  async login(req, res) {
    const data = parseBody(loginSchema, req.body);
    const result = await authService.login(data);
    setTokenCookie(res, result.token);
    res.json(result);
  },

  async logout(req, res) {
    res.clearCookie(config.cookieName, { path: '/' });
    res.status(204).send();
  },

  async me(req, res) {
    if (!req.user) {
      throw new AppError(401, 'Unauthorized');
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    res.json(user);
  },
};
