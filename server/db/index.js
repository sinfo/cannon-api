const mongoose = require('mongoose')
const mongoUrl = require('../../config').mongo.url
const log = require('../helpers/logger')

mongoose.connect(mongoUrl, {connectTimeoutMS: 1000}).catch(
  ((err) => {
    log.error({err}, 'Unable to connect to MongoDB.\n' +
      'If running Cannon locally, start MongoDB (or its Docker container) and verify its port mapping.\n' +
      'In that case, Cannon expects localhost:27018 by default; the default MongoDB container port is 27017.')
    process.exit(1)
  })
)

const db = mongoose.connection

log.info('Connecting to db...')

db.on('error', function (err) {
  log.error('MongoDB disconnected after Cannon started. Database-backed requests may fail.\n', err)
})

db.once('open', function () {
  log.info('Successfully connected to mongoDB')
})

module.exports = db

