'use strict'

require('dotenv').config({
  path: (process.env.NODE_ENV !== 'test'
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
  uploadDir: process.env.APP_UPLOAD_PROFILES_DIR ? path.resolve(process.env.APP_UPLOAD_PROFILES_DIR) : path.resolve('public', 'profileimg'),
  api: {
    validVersions: process.env.API_VALID_VERSIONS ? JSON.parse(process.env.API_DEFAULT_VERSIONS) : [1],
    defaultVersion: process.env.API_DEFAULT_VERSION || 1
  },
  classifierAPI: {
    apiBaseURL: process.env.CLASSIFIER_API_BASE_URL || 'http://localhost:5001'
  }
}

config.auditor = require('./servicesAuditor')(config)
config.auditor.init()

module.exports = Object.freeze(config)
