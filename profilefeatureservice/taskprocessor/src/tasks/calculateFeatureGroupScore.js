'use strict'

module.exports = async function (job) {
  const config = require('../config')
  const featureEngineClient = require('../featureEngineClient')(config)
  const queueClient = require('./../utils/queueClient')

  try {
    const response = await featureEngineClient.calculateFeatureGroupScore({
      ...job.data
    })

    await queueClient.publishComparingResult(response)

    return response
  } catch (err) {
    console.error('Error procesando comparing: ' + err)
    return null
  }
}
