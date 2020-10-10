'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')
const moment = require('moment')

const {
  CONNECTED_PET_STATE
} = require('../../constants')

module.exports = (
  prevConditions = {},
  {
    elapsedTimeToResuggest = 5 // days
  } = {}
) => {
  /**
   * pet_state equal to 'connected' and (
   *   total_suggestions is 0 or
   *   elapsed from last_suggestion >= elapsedTimeToResuggest days
   * )
   */
  const suggestionCond = {
    [Op.and]: [
      { pet_state: CONNECTED_PET_STATE },
      {
        [Op.or]: [
          { total_suggestions: 0 },
          {
            last_suggestion: {
              [Op.gte]: moment.utc().subtract(elapsedTimeToResuggest, 'days')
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
        suggestionCond
      ]
    } : suggestionCond
  }

  return opts
}
