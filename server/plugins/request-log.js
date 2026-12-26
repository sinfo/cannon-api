const log = require('../helpers/logger')

// Never log headers, payloads or query strings here: they can contain tokens
function describe (request) {
  const credentials = request.auth.credentials
  return {
    requestId: request.info.id,
    user: credentials && credentials.user ? credentials.user.id : undefined,
    method: request.method.toUpperCase(),
    route: request.route.path
  }
}

function levelFor (status) {
  if (status >= 500) return 'error'
  if (status >= 400) return 'warn'
  return 'info'
}

module.exports = {
  name: 'request-log',
  register (server) {
    // The real error behind every 500, even if no handler logged it
    server.events.on({ name: 'request', channels: 'error' }, (request, event) => {
      log.error({ ...describe(request), err: event.error }, 'request failed')
    })

    // One line per request
    server.events.on('response', (request) => {
      const status = request.response ? request.response.statusCode : undefined
      const ms = Date.now() - request.info.received
      log[levelFor(status)]({ ...describe(request), status, ms }, 'request')
    })
  }
}
