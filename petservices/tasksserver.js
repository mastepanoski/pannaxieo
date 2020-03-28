'use strict'

require('module-alias/register')

const chalk = require('chalk')

const Package = require('./package.json')
const config = require('./src/infrastructure/apiserver/config')
const tasksProcessor = require('./src/infrastructure/apiserver/tasksProcessor')(config)

tasksProcessor.start()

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
    process.stdout.write(chalk.yellow(`⏹ ${Package.name} [TASKS] is going to shutdown...`))
    await tasksProcessor.stop()
    process.stdout.write(chalk.green(`✔️ ${Package.name} [TASKS] was stopped successfully.\n`), () => {
      process.exit(0)
    })
  } catch (err) {
    process.stderr.write(chalk.red(`❌ ${Package.name} [TASKS]: An error has ocurred. Err: ${err}\n`), () => {
      process.exit(1)
    })
  }
})
