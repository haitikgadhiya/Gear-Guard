const crypto = require('node:crypto')
const User = require('./models/Usermodel')
exports.digest = value => crypto.createHash('sha256').update(value).digest('hex')
exports.generate = () => crypto.randomBytes(32).toString('hex')

exports.requireSession = async (req, res, next) => {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get('authorization') || '')?.[1]
  if (!token || !await User.exists({sessionHash: exports.digest(token), sessionUntil: {$gt: new Date()}}))
    return res.status(401).json({message: 'Please sign in again'})
  next()
}

exports.validateAccount = (req, res, next) => {
  const {email, password, username} = req.body || {}
  const invalid = message => res.status(400).json({message})
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return invalid('Enter a valid email')
  if (req.path !== '/check-email' && (typeof password !== 'string' || !password))
    return invalid('Password required')
  if (['/users','/reset-password'].includes(req.path) && (password.length < 8 || Buffer.byteLength(password)>72))
    return invalid('Use at least 8 characters and at most 72 bytes')
  if (req.path === '/users' && (typeof username !== 'string' || !username.trim()))
    return invalid('Username required')
  next()
}
