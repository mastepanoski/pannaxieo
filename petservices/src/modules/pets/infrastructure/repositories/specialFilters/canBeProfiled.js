'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')
const moment = require('moment')

const {
  COMMITTED_PET_STATE,
  PROFILING_PET_STATE
} = require('../../constants')

module.exports = (prevConditions = {}, { elapsedTime = 5 } = {}) => {
  /* committed or profiling and update_at >= moment.utc().subtract(DEFAULT_TIME_ELAPSED, 'minutes') */
  const profilingCond = {
    [Op.or]: [
      { pet_state: COMMITTED_PET_STATE },
      {
        [Op.and]: [
          { pet_state: PROFILING_PET_STATE },
          {
            updated_at: {
              [Op.gte]: moment.utc().subtract(elapsedTime, 'minutes')
            }
          }
        ]
      }
    ]
  }
  const opts = {
    ...prevConditions,
    where: prevConditions && prevConditions.where ? {
      [Op.and]: [
        prevConditions.where,
        profilingCond
      ]
    } : profilingCond
  }

  return opts
}
