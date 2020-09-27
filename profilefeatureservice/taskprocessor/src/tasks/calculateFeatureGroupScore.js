'use strict'

module.exports = context => async data => {
  const featureEngineClient = require('../featureEngineClient')(context.config)

  try {
    const response = await featureEngineClient.calculateFeatureGroupScore({
      ...data
    })

    await context.eventBus.publishComparingResult(response)

    return response
  } catch (err) {
    console.error('Error procesando comparing: ' + err)
    return null
  }
}
