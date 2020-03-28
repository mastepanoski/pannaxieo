'use strict'

// const Package = require('@naxieo_petservices//package.json')
const taskProcFactory = require('@quickwire/moduledef/taskProcFactory')
const {
  COMMIT_FEATURED_PROFILE_EVENT
} = require('@quickwire/constants')

module.exports = taskProcFactory(
  config => async ({
    profile_id: profileId,
    op_status: opStatus
  }) => {
    console.warn('Implement commit Featured Profile')
  },
  COMMIT_FEATURED_PROFILE_EVENT
)
