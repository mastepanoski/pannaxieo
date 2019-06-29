'use strict'

require('dotenv').config({
  path: (process.env.NODE_ENV !== 'test'
    ? '.env'
    : '.env.test')
})

module.exports = {
  port: process.env.APP_PORT,
  host: process.env.APP_HOST || '127.0.0.1',
  debug: process.env.APP_DEBUG === 'true',
  logging: process.env.APP_DEBUG === 'true' ? console.log : () => { },
  db: require('../datasources')(process.env.APP_DEBUG === 'true'),
  api: {
    validVersions: process.env.API_VALID_VERSIONS ? JSON.parse(process.env.API_DEFAULT_VERSIONS) : [1],
    defaultVersion: process.env.API_DEFAULT_VERSION || 1
  }
}
