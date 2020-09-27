'use strict'

module.exports = context => async data => {
  const featureEngineClient = require('../featureEngineClient')(context.config)

  try {
    const response = await featureEngineClient.publishFeature({ ...data })

    await context.eventBus.publishFeaturingResult(response)

    return response
  } catch (err) {
    console.error('Error procesando feature: ' + err)
    return null
  }
}
