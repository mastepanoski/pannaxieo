'use strict'

/* Libraries */
const path = require('path')

/* Global configuration */
const config = require('./src/config')
const Package = require('./package.json')
const queueFactory = require('./src/utils/queueFactory')(config)

const ServerBuilder = (function () {
  /* Queues */
  const comparingQueue = queueFactory(config.queues.comparingQueueName)
  const publishingQueue = queueFactory(config.queues.publishingQueueName)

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
  (async () => {
    const server = await ServerBuilder.build()

    console.log(`${Package.name} is on and waiting for tasks.`)

    if (process.platform === 'win32') {
      const rl = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      })

      rl.on('SIGINT', function () {
        process.emit('SIGINT')
      })
    }

    process.on('SIGINT', async () => {
      // graceful shutdown
      try {
        process.stdout.write(`${Package.name} is going to shutdown...`)
        await server.stop()
        process.stdout.write(`${Package.name} was stopped successfuly.\n`, () => {
          process.exit(0)
        })
      } catch (err) {
        process.stderr.write(`Caught Exception. Err: ${err}\n`, () => {
          process.exit(1)
        })
      }
    })
  })()
} else {
  module.exports = ServerBuilder
}
