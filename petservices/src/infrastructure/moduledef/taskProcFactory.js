'use strict'

module.exports = (taskHandler, taskType) => config => ({
  taskType,
  execute: taskHandler(config)
})
