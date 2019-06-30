'use strict'

module.exports = async function (job) {
  const config = require('../config')
  const featureEngineClient = require('../featureEngineClient')(config)

  const response = await featureEngineClient.publishFeature({ ...job.data })
  return response
}
