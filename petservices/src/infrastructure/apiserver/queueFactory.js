'use strict'

const Redis = require('ioredis')
const Queue = require('bull')

module.exports = ({
  queues
}) => {
  const client = new Redis(queues.REDIS_URL)
  const subscriber = new Redis(queues.REDIS_URL)

  const opts = {
    createClient: function (type) {
      switch (type) {
        case 'client':
          return client
        case 'subscriber':
          return subscriber
        default:
          return new Redis(queues.REDIS_URL)
      }
    }
  }

  return queueName => new Queue(queueName, opts)
}
