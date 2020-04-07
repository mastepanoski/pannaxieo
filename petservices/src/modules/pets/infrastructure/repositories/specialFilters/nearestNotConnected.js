'use strict'

const Sequelize = require('sequelize')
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
  let cond = `NOT EXISTS (SELECT PetConn.id FROM ${PetConn.tableName} `
  cond += `PetConn WHERE PetConn.${restrictToProfileType === LOSTPET_PROF_TYPE ? LOSTPET_PROF_TYPE : FOUNDPET_PROF_TYPE} = ${refId} `
  cond += ` AND PetConn.${restrictToProfileType === LOSTPET_PROF_TYPE ? FOUNDPET_PROF_TYPE : LOSTPET_PROF_TYPE} = Pet.id LIMIT 1)`

  const profilingCond = {
    [Op.and]: [
      { pet_type: restrictToPetType === DOG_PET_TYPE ? DOG_PET_TYPE : CAT_PET_TYPE },
      { profile_type: restrictToProfileType === LOSTPET_PROF_TYPE ? FOUNDPET_PROF_TYPE : LOSTPET_PROF_TYPE },
      {
        distance: {
          [Op.lte]: maxDistanceKms * 1000
        }
      },
      {
        id: {
          [Op.ne]: refId
        }
      },
      Sequelize.literal(cond)
    ]
  }

  const location = Sequelize.literal(`ST_GeomFromText('POINT(${refCoords[0]} ${refCoords[1]})')`)
  const distance = Sequelize.fn('ST_Distance_Sphere', Sequelize.literal('coords'), location)

  const opts = {
    ...prevConditions,
    attributes: [
      ...(prevConditions.attributes || []),
      [distance, 'distance']
    ],
    where: {
      ...((prevConditions && prevConditions.where) || {}),
      ...profilingCond
    }
  }

  return opts
}
