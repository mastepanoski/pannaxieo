'use strict'

module.exports = function (job) {
  const config = require('../config')
  const featureEngineClient = require('../featureEngineClient')(config)

  return featureEngineClient.calculateFeatureGroupScore({
    ...job.data
  })
}
