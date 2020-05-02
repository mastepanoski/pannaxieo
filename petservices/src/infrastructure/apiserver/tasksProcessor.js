'use strict'

const Package = require('../../../package.json')
const CronJob = require('cron').CronJob

const path = require('path')
const glob = require('glob')
const util = require('util')

const {
  COMMIT_FEATURED_PROFILE_EVENT,
  COMMIT_COMPARED_PROFILES_EVENT
} = require('../constants')

module.exports = config => {
  /* Queues */
  const queueClient = require('./queueClient')(config)

  /* Adapters */
  const taskProcessor = {
    publishFeature: queueClient.publishFeature,
    calculateFeatureGroupScore: queueClient.calculateFeatureGroupScore
  }

  const procQueue = {
    process: globalProcessor => {
      queueClient.getFeaturingResultQueue().process(job => globalProcessor({
        ...job,
        data: {
          ...job.data,
          taskType: COMMIT_FEATURED_PROFILE_EVENT
        }
      }))
      queueClient.getComparingResultQueue().process(job => globalProcessor({
        ...job,
        data: {
          ...job.data,
          taskType: COMMIT_COMPARED_PROFILES_EVENT
        }
      }))
    },
    close: async () => {
      /* await queueClient.getFeaturingResultQueue().close()
      await queueClient.getComparingResultQueue().close() */
    }
  }

  const fullConfig = {
    ...config,
    taskProcessor
  }
  /* - End Adapters - */

  /* Load tasks */
  const tasks = glob.sync('**/tasks/*.js', {
    cwd: path.resolve('src', 'modules'),
    absolute: true
  })

  const taskProcs = glob.sync('*/taskprocs/*.js', {
    cwd: path.resolve('src', 'modules'),
    absolute: true
  }).map(taskProc => require(taskProc)(fullConfig))

  const cronTasks = tasks.map(task => {
    const curTask = require(task)(fullConfig)
    const job = new CronJob(curTask.cronTime, curTask.execute, null, false)

    return {
      label: curTask.label,
      job
    }
  })
  /* - End load tasks - */

  /* Normalize task processing */
  const globalProcessor = async function ({ data }) {
    try {
      await Promise.all(taskProcs.filter(taskProc => data && taskProc.taskType === data.taskType).map(taskProc => {
        return taskProc.execute(data)
      }))
    } catch (err) {
      console.error('❌ Error processing queued tasks: ' + util.inspect(err))
      // force to try again
      throw err
    }
  }

  return {
    start: async () => {
      for (const task of cronTasks) {
        try {
          console.log(`✔️ Task: ${task.label} started [${Package.name}]`)
          await task.job.start()
        } catch (err) {
          console.error(`❌ Failed to start task: ${task.label} [${Package.name}]`)
        }
      }

      console.log(`🚀 Task processor ${Package.name} started. 😀`)
      console.log(`Starting task processor queues ${Package.name}...`)
      try {
        procQueue.process(globalProcessor)
        console.log(`🚀 Task processor queues ${Package.name} have been started. 😀`)
      } catch (err) {
        console.error(`❌ [START_TASKS] The task processor ${Package.name} has failed: ${err}`)
      }
    },
    stop: async () => {
      try {
        await procQueue.close()
        console.log(`✔️ Task processor queues ${Package.name} have been stopped.`)
      } catch (err) {
        console.warn(`❌ [START_TASKS] The task processor ${Package.name} failed to try to stop it: ${err}`)
      }

      for (const task of cronTasks) {
        try {
          await task.job.stop()
        } catch (err) {
          console.warn(`❌ Failed to stop task: ${task.label} [${Package.name}]`)
        }
      }

      console.log(`✔️ Task processor ${Package.name} stopped.`)
    }
  }
}
