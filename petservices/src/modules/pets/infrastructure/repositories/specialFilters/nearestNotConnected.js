'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const Pet = require('../../entities/Pet')
const PetConn = require('../../entities/PetConn')

const { Op } = Sequelize

const {
  LOSTPET_PROF_TYPE
} = require('../../constants')

// get the nearest( <= 200 kms) not connected pets of the opposite profile type and with the same pet type

module.exports = (prevConditions = {}, {
  maxDistanceKms = 200,
  refCoords,
  refId,
  restrictToPetProfile,
  restrictToPetType
} = {}) => {
  let cond = `NOT EXISTS (SELECT * FROM ${PetConn.tableName} `
  cond += `PetConn WHERE PetConn.${(restrictToPetProfile === LOSTPET_PROF_TYPE ? 'found' : 'lost') + '_pet_id'} = '${refId}' `
  cond += ` AND PetConn.${(restrictToPetProfile === LOSTPET_PROF_TYPE ? 'lost' : 'found') + '_pet_id'} = ${Pet.tableName}.id LIMIT 1)`

  const distance = Sequelize.literal(`${Sequelize.NAXIEO_FUNCS.distance('coords', refCoords)} <= ${maxDistanceKms * 1000}`)

  const profilingCond = {
    [Op.and]: [
      { pet_type: restrictToPetType },
      { profile_type: restrictToPetProfile },
      distance,
      {
        id: {
          [Op.ne]: refId
        }
      },
      Sequelize.literal(cond)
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
