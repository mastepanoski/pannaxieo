'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')
const moment = require('moment')

const {
  BUILT_PET_CONN_STATE,
  DISCARDED_PET_CONN_STATE
} = require('../../constants')

module.exports = (
  prevConditions = {},
  {
    lostPetId,
    elapsedTimeToResuggest = 5 // days
  } = {}
) => {
  /**
   * c_state is 'built' or (
   *   c_state is 'discarded' and
   *   elapsed from updated_at >= elapsedTimeToResuggest days
   * )
   */
  const suggestionCond = {
    [Op.and]: [
      { lost_pet_id: lostPetId },
      {
        [Op.or]: [
          { c_state: BUILT_PET_CONN_STATE },
          {
            [Op.and]: [
              { c_state: DISCARDED_PET_CONN_STATE },
              {
                updated_at: {
                  [Op.gte]: moment.utc().subtract(elapsedTimeToResuggest, 'days')
                }
              }
            ]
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
    } : suggestionCond,
    order: [['s_score', 'ASC'], ['distance', 'ASC']]
  }

  return opts
}
