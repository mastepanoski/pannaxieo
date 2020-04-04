'use strict'

module.exports = (prevConditions = {}, {
  maxDistanceKms = 200,
  refCoords,
  refId,
  restrictToProfileType,
  restrictToPetType
} = {}) => {
  const profilingCond = {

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
