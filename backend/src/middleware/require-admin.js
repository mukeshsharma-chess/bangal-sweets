import crypto from 'node:crypto';

function decodePart(value) {
  return Buffer.from(value, 'base64url');
}

export function requireAdmin(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return res.status(401).json({ message: 'Administrator authentication is required.' });

  try {
    const [encodedHeader, encodedPayload, encodedSignature, extra] = token.split('.');
    if (!encodedHeader || !encodedPayload || !encodedSignature || extra) throw new Error('Invalid token');
    const header = JSON.parse(decodePart(encodedHeader).toString('utf8'));
    const payload = JSON.parse(decodePart(encodedPayload).toString('utf8'));
    if (header.alg !== 'HS256' || (payload.exp && Number(payload.exp) <= Date.now() / 1000)) throw new Error('Invalid token');

    const expected = crypto.createHmac('sha256', secret).update(`${encodedHeader}.${encodedPayload}`).digest();
    const received = decodePart(encodedSignature);
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) throw new Error('Invalid token');

    const roleClaims = [payload.roles, payload.role, payload.user?.roles, payload.user?.role]
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .map((role) => String(role || '').trim().toLowerCase());
    const isAdmin = payload.isAdmin === true || roleClaims.some((role) => ['admin', 'superadmin'].includes(role));
    if (!isAdmin) {
      return res.status(403).json({ message: 'Administrator access is required.' });
    }
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: 'Administrator authentication is invalid or expired.' });
  }
}
