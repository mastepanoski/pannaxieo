'use strict'

const Sequelize = require('sequelize')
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

  const distance = Sequelize.literal(`ST_Distance_Sphere(coords,ST_GeomFromText('POINT(${refCoords[1]} ${refCoords[0]})')) <= ${maxDistanceKms * 1000}`)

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
    where: {
      ...((prevConditions && prevConditions.where) || {}),
      ...profilingCond
    }
  }

  return opts
}
