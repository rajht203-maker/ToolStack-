import type { Request, Response } from 'express';
import { handleSslCheck } from '../../server/apiHandlers.ts';

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }
  return handleSslCheck(req, res);
}
