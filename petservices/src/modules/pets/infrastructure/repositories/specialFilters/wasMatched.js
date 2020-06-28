'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')

const {
  RESOLVED_PET_CONN_STATE,
  CONFIRMED_MATCHING_CONN_STATE
} = require('../../constants')

module.exports = (prevConditions = {}) => {
  const newCond = {
    [Op.or]: [
      { c_state: RESOLVED_PET_CONN_STATE },
      { c_state: CONFIRMED_MATCHING_CONN_STATE }
    ]
  }

  const opts = {
    ...prevConditions,
    where: {
      ...((prevConditions && prevConditions.where) || {}),
      ...newCond
    }
  }

  return opts
}
