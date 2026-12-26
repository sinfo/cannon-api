const bunyan = require('bunyan')
const config = require('../../config')

const showError = bunyan.stdSerializers.err

module.exports = bunyan.createLogger({
  ...config.bunyan,
  serializers: { err: showError, error: showError }
})
