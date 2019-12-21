'use strict'

const Package = require('../../../package.json')
const CronJob = require('cron').CronJob

const path = require('path')
const glob = require('glob')

module.exports = config => {
  const tasks = glob.sync('**/crontasks/*.js', {
    cwd: path.resolve('src', 'modules'),
    absolute: true
  })

  const cronTasks = tasks.map(task => {
    const curTask = require(task)(config)
    const job = new CronJob(curTask.cronTime, curTask.execute, null, false)

    return {
      label: curTask.label,
      job
    }
  })

  return {
    start: async () => {
      for (const task of cronTasks) {
        try {
          console.log(`✔️ Iniciada tarea: ${task.label} en ${Package.name}`)
          await task.job.start()
        } catch (err) {
          console.error(`❌ Falló al iniciar la tarea: ${task.label} en ${Package.name}`)
        }
      }

      console.log(`🚀 Procesador de tareas de ${Package.name} iniciado. 😀`)
    },
    stop: async () => {
      for (const task of cronTasks) {
        try {
          await task.job.stop()
        } catch (err) {
          console.warn(`❌ Falló al detener la tarea: ${task.label} en ${Package.name}`)
        }
      }

      console.log(`✔️ Procesador de tareas de ${Package.name} finalizado.`)
    }
  }
}
