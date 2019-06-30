'use strict'

require('dotenv').config({
  path: (process.env.NODE_ENV !== 'test'
    ? '.env'
    : '.env.test')
})

let config = {
  featureEngine: {
    port: process.env.PANNAXIO_FEATUREENGINE_PORT,
    host: process.env.PANNAXIO_FEATUREENGINE_HOST
  },
  queues: {
    comparingQueueName: process.env.PANNAXIO_COMPARING_QUEUE || 'pannaxieo-feature-publishing',
    publishingQueueName: process.env.PANNAXIO_PUBLISHING_QUEUE || 'pannaxieo-feature-comparing'
  },
  logging: process.env.APP_DEBUG === 'true' ? console.log : () => { }
}

module.exports = config
