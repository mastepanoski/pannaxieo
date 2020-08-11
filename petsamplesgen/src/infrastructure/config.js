'use strict'

const path = require('path')
const fs = require('fs')

const deployEnv = path.resolve('deploy', '.env')
const serviceAccount = path.resolve('deploy', 'serviceAccountKey.json')

// Load environment variables from .env
require('dotenv').config({
  path: process.env.NODE_ENV !== 'test' ? (fs.existsSync(deployEnv) ? deployEnv : path.resolve('.env')) : '.env.test'
})

const config = {
  debug: process.env.APP_DEBUG === 'true',
  logging: process.env.APP_DEBUG === 'true' ? console.log : () => { },
  firebaseConfig: {
    db: process.env.FIREBASE_DB || null,
    serviceAccount: fs.existsSync(serviceAccount) ? serviceAccount : null
  },
  petServicesBaseURL: process.env.PET_SERVICE_SERVER || null
}

module.exports = Object.freeze(config)
