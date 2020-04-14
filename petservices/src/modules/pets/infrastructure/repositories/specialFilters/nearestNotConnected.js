'use strict'

const Sequelize = require('sequelize')
const Pet = require('../../entities/Pet')
const PetConn = require('../../entities/PetConn')

const { Op } = Sequelize

const {
  DOG_PET_TYPE,
  CAT_PET_TYPE,
  LOSTPET_PROF_TYPE,
  FOUNDPET_PROF_TYPE
} = require('../../constants')

// get the nearest( <= 200 kms) not connected pets of the opposite profile type and with the same pet type

module.exports = (prevConditions = {}, {
  maxDistanceKms = 200,
  refCoords,
  refId,
  restrictToProfileType,
  restrictToPetType
} = {}) => {
  let cond = `NOT EXISTS (SELECT * FROM ${PetConn.tableName} `
  cond += `PetConn WHERE PetConn.${restrictToProfileType === LOSTPET_PROF_TYPE ? 'lost_pet_id' : 'found_pet_id'} = '${refId}' `
  cond += ` AND PetConn.${restrictToProfileType === LOSTPET_PROF_TYPE ? 'found_pet_id' : 'lost_pet_id'} = ${Pet.tableName}.id LIMIT 1)`

  const distance = Sequelize.literal(`ST_Distance_Sphere(coords,ST_GeomFromText('POINT(${refCoords[1]} ${refCoords[0]})')) <= ${maxDistanceKms * 1000}`)

  const profilingCond = {
    [Op.and]: [
      { pet_type: restrictToPetType === DOG_PET_TYPE ? DOG_PET_TYPE : CAT_PET_TYPE },
      { profile_type: restrictToProfileType === LOSTPET_PROF_TYPE ? FOUNDPET_PROF_TYPE : LOSTPET_PROF_TYPE },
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
