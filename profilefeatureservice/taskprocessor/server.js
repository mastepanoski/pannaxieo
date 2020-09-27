'use strict'

/* Libraries */
const chalk = require('chalk')

/* Global configuration */
const config = require('./src/config')
const Package = require('./package.json')

const ServerBuilder = (function () {
  const eventBus = require('./src/utils/eventBus')()

  return {
    build: async function () {
      eventBus.subscribePublishingEvent(require('./src/tasks/publishFeature')({
        config,
        eventBus
      }))
      eventBus.subscribeComparingEvent(require('./src/tasks/calculateFeatureGroupScore')({
        config,
        eventBus
      }))

      return this
    },
    stop: async function () {
      await eventBus.stopAll()
    }
  }
})()

if (!module.parent) {
  (async () => {
    const server = await ServerBuilder.build()

    console.log(chalk.green(`🚀 ${Package.name} is on and waiting for tasks 😀.`))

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
        process.stdout.write(chalk.yellow(`🛑 ${Package.name} is going to shutdown...`))
        await server.stop()
        process.stdout.write(chalk.green(`✔️ ${Package.name} was stopped successfully.\n`), () => {
          process.exit(0)
        })
      } catch (err) {
        process.stderr.write(chalk.red(`❌ Caught Exception. Err: ${err}\n`), () => {
          process.exit(1)
        })
      }
    })
  })()
} else {
  module.exports = ServerBuilder
}
