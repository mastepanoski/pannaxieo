'use strict'

module.exports = async function (job) {
  const config = require('../config')
  const featureEngineClient = require('../featureEngineClient')(config)
  const queueClient = require('./../utils/queueClient')

  try {
    console.log('Procesando feature...')
    console.log('Data ... ' + JSON.stringify(job.data))
    const response = await featureEngineClient.publishFeature({ ...job.data })

    await queueClient.publishFeaturingResult(response)

    return response
  } catch (err) {
    console.error('Error procesando feature: ' + err)
    return null
  }
}
