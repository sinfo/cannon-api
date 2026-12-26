const jwt = require('jsonwebtoken')
const Boom = require('@hapi/boom')
const log = require('../helpers/logger')
const User = require('../db/user')
const tokenConfig = require('../../config').auth.token

function createJwt (userId) {
  const options = {
    algorithm: tokenConfig.algorithm,
    expiresIn: tokenConfig.expiresIn,
    issuer: tokenConfig.issuer
  }

  const token = jwt.sign({ userId }, tokenConfig.privateKey, options)
  return { token }
}

async function verify (request, token, h) {
  const credentials = {}
  let isValid = false

  let decoded
  try {
    decoded = jwt.verify(token, tokenConfig.publicKey, { issuer: tokenConfig.issuer })
  } catch (err) {
    // Invalid token (malformed/expired/invalid signature)
    log.error({ err }, '[Auth] token verification failed')
    throw Boom.unauthorized('Invalid token')
  }

  const user = await User.findOne({ id: decoded.userId })

  if (!user) {
    log.error({ userId: decoded.userId }, '[Auth] user not found')
    throw Boom.unauthorized()
  }

  credentials.user = user.toObject({ getters: true })
  credentials.scope = user.role
  isValid = true
  return { isValid, credentials }
}

module.exports.verify = verify
module.exports.createJwt = createJwt
