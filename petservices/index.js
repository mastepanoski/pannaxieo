'use strict'

/* Libraries */
const chalk = require('chalk')
const Hoek = require('@hapi/hoek')

const Package = require('./package.json')
const ServerBuilder = require('./src/infrastructure/apiserver')

const start = async function () {
  try {
    const serverBuilder = new ServerBuilder()
    const server = await serverBuilder.build()
    await server.start()

    const { globalConfig } = serverBuilder.getContext()

    console.log(chalk.green(`🚀 ${Package.name} is on and waiting for tasks 😀 on http://${globalConfig.host}:${globalConfig.port}`))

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
  } catch (err) {
    Hoek.assert(!err, err)
  }
}

start()
