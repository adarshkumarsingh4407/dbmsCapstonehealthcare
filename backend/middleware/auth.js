const crypto = require('crypto');
const sessions = new Map(); // token -> user

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
}

function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(pw, salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
}

function createSession(user) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, user);
  return token;
}

function destroySession(token) {
  sessions.delete(token);
}

// requireRole('admin') -> sirf admin. requireRole() -> koi bhi logged-in user.
function requireRole(...roles) {
  return (req, res, next) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const user = sessions.get(token);
    if (!user) return res.status(401).json({ error: 'Pehle login karo' });
    if (roles.length && !roles.includes(user.role))
      return res.status(403).json({ error: 'Is section ki ijazat nahi hai' });
    req.user = user;
    req.token = token;
    next();
  };
}

module.exports = { hashPassword, verifyPassword, createSession, destroySession, requireRole };
