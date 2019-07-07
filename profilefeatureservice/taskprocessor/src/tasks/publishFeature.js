'use strict'

// const util = require('util')

module.exports = async function (job) {
  const config = require('../config')
  const featureEngineClient = require('../featureEngineClient')(config)
  const queueClient = require('./../utils/queueClient')

  try {
    const response = await featureEngineClient.publishFeature({ ...job.data })
    // console.log('RESPONSE ' + util.inspect(response))
    await queueClient.publishFeaturingResult(response)

    return response
  } catch (err) {
    console.error('Error procesando feature: ' + err)
    return null
  }
}
