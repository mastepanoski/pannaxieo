'use strict'

const isTestMode = process.env.NODE_ENV === 'test'

require('dotenv').config({
  path: (!isTestMode
    ? '.env'
    : '.env.test')
})

const path = require('path')

const config = {
  port: process.env.APP_PORT,
  host: process.env.APP_HOST || '127.0.0.1',
  debug: process.env.APP_DEBUG === 'true',
  logging: process.env.APP_DEBUG === 'true' ? console.log : () => { },
  db: require('../datasources')(process.env.APP_DEBUG === 'true'),
  cdn: process.env.APP_CDN,
  uploadDir: process.env.APP_UPLOAD_PROFILES_DIR ? path.resolve(process.env.APP_UPLOAD_PROFILES_DIR) : path.resolve('uploads', 'profileimg'),
  api: {
    validVersions: process.env.API_VALID_VERSIONS ? JSON.parse(process.env.API_DEFAULT_VERSIONS) : [1],
    defaultVersion: process.env.API_DEFAULT_VERSION || 1
  },
  classifierAPI: {
    apiBaseURL: process.env.CLASSIFIER_API_BASE_URL || 'http://localhost:5001'
  },
  queues: {
    REDIS_URL: process.env.PANNAXIEO_REDIS_URL || 'redis://127.0.0.1:6379/4',
    comparingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_COMPARING_QUEUE || 'pannaxieo-f-cmp'),
    publishingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_PUBLISHING_QUEUE || 'pannaxieo-f-pub'),
    resultComparingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_RESULT_COMPARING_QUEUE || 'pannaxieo-res-f-cmp'),
    resultPublishingQueueName: (!isTestMode ? '' : 'test-') + (process.env.PANNAXIEO_RESULT_PUBLISHING_QUEUE || 'pannaxieo-res-f-pub')
  }
}

config.auditor = require('./servicesAuditor')(config)
config.auditor.init()

module.exports = Object.freeze(config)
