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
  eventBus: {
    host: process.env.PANNAXIEO_EVENTBUS_HOST || 'nats://127.0.0.1:4242',
    COMPARING_PET_EVENT: 'pannaxieo.comparingPet',
    PUBLISHING_PET_EVENT: 'pannaxieo.publishingPet',
    COMPARED_PET_EVENT: 'pannaxieo.comparedPet',
    PUBLISHED_PET_EVENT: 'pannaxieo.publishedPet'
  }
}

config.auditor = require('./servicesAuditor')(config)
config.auditor.init()

module.exports = Object.freeze(config)
