'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')

const {
  RESOLVED_PET_CONN_STATE,
  CONFIRMED_MATCHING_CONN_STATE
} = require('../../constants')

module.exports = (prevConditions = {}, {
  lost_pet_id: lostPetId = null,
  found_pet_id: foundPetId = null
} = {}) => {
  let newCond = {
    [Op.or]: [
      { c_state: RESOLVED_PET_CONN_STATE },
      { c_state: CONFIRMED_MATCHING_CONN_STATE }
    ]
  }

  if (foundPetId) {
    newCond = {
      [Op.and]: [
        { found_pet_id: foundPetId },
        newCond
      ]
    }
  }

  if (lostPetId) {
    newCond = {
      [Op.and]: [
        { lost_pet_id: lostPetId },
        newCond
      ]
    }
  }

  const opts = {
    ...prevConditions,
    where: prevConditions && prevConditions.where ? {
      [Op.and]: [
        prevConditions.where,
        newCond
      ]
    } : newCond
  }

  return opts
}
