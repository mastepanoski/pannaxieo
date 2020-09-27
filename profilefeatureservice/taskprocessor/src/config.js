'use strict'

const isTestMode = process.env.NODE_ENV === 'test'

require('dotenv').config({
  path: (!isTestMode ? '.env' : '.env.test')
})

const isDebugMode = process.env.APP_DEBUG === 'true'

const config = {
  isTestMode,
  featureEngine: {
    port: process.env.PANNAXIEO_FEATUREENGINE_PORT,
    host: process.env.PANNAXIEO_FEATUREENGINE_HOST
  },
  eventBus: {
    host: process.env.PANNAXIEO_EVENTBUS_HOST || 'nats://127.0.0.1:4242',
    COMPARING_PET_EVENT: 'pannaxieo.comparingPet',
    PUBLISHING_PET_EVENT: 'pannaxieo.publishingPet',
    COMPARED_PET_EVENT: 'pannaxieo.comparedPet',
    PUBLISHED_PET_EVENT: 'pannaxieo.publishedPet'
  },
  logging: isDebugMode ? console.log : () => { }
}

module.exports = config
