'use strict'

/* Libraries */
const Queue = require('bull')
const path = require('path')

/* Global configuration */
const config = require('./src/config')
const Package = require('./package.json')

const ServerBuilder = (function () {
  /* Queues */
  const comparingQueue = new Queue(config.queues.comparingQueueName)
  const publishingQueue = new Queue(config.queues.publishingQueueName)

  return {
    build: async function () {
      /* Wait for processing */
      comparingQueue.process(path.resolve('src', 'tasks', 'calculateFeatureGroupScore.js'))
      publishingQueue.process(path.resolve('src', 'tasks', 'publishFeature.js'))

      return this
    },
    stop: async function () {
      await comparingQueue.close()
      await publishingQueue.close()
    }
  }
})()

if (!module.parent) {
  ServerBuilder.build().then(() => {
    console.log(`${Package.name} is on and waiting for tasks.`)
  })
} else {
  module.exports = ServerBuilder
}
