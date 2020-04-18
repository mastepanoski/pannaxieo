'use strict'

const faker = require('faker')

module.exports = {
  fakeNearCoordinate: ({
    lat,
    lon,
    maxDistance = 10000
  }) => {
    const TH = Math.PI * 50 / 180 // Must convert Bearing in degrees to radians
    const EARTH_RADIUS = 6378 * 1000
    const distance = maxDistance - (10 * faker.random.number({ min: 0, max: 50 }))

    lat = parseFloat(lat)
    lon = parseFloat(lon)

    return [
      Math.asin(Math.sin(lat) * Math.cos(distance / EARTH_RADIUS) + Math.cos(lat) * Math.sin(distance / EARTH_RADIUS) * Math.cos(TH)),
      lon + Math.atan2(Math.sin(TH) * Math.sin(distance / EARTH_RADIUS) * Math.cos(lat), Math.cos(distance / EARTH_RADIUS) - Math.sin(lat) * Math.sin(lat))
    ]
  }
}
