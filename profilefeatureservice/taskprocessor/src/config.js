'use strict'

const isTestMode = process.env.NODE_ENV === 'test'

require('dotenv').config({
  path: (!isTestMode ? '.env' : '.env.test')
})

const isDebugMode = process.env.APP_DEBUG === 'true'

let config = {
  isTestMode,
  featureEngine: {
    port: process.env.PANNAXIEO_FEATUREENGINE_PORT,
    host: process.env.PANNAXIEO_FEATUREENGINE_HOST
  },
  queues: {
    REDIS_URL: process.env.PANNAXIEO_REDIS_URL || 'redis://127.0.0.1:6379/4',
    comparingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_COMPARING_QUEUE || 'pannaxieo-feature-publishing'),
    publishingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_PUBLISHING_QUEUE || 'pannaxieo-feature-comparing'),
    resultComparingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_RESULT_COMPARING_QUEUE || 'pannaxieo-result-feature-publishing'),
    resultPublishingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_RESULT_PUBLISHING_QUEUE || 'pannaxieo-result-feature-comparing')
  },
  logging: isDebugMode ? console.log : () => { }
}

module.exports = config
