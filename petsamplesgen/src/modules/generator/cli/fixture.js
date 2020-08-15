'use strict'

const moment = require('moment-timezone')
const faker = require('faker')
const path = require('path')
const glob = require('glob')

const getARandomTimezone = () => {
  const timezones = moment.tz.names()
  return timezones[faker.random.number({
    min: 0,
    max: timezones.length - 1
  })]
}

const getNewUser = () => {
  return {
    id: faker.random.uuid(),
    user_uid: faker.random.uuid(),
    first_name: faker.name.firstName(),
    last_name: faker.name.lastName(),
    phone: faker.phone.phoneNumber(),
    email: `${faker.internet.userName().toLowerCase()}@naxieotest.com`,
    du: `${faker.random.number(40000000)}`,
    timezone: getARandomTimezone(),
    last_activity: faker.date.recent(),
    enabled: faker.random.number() % 2 === 0,
    created_at: faker.date.recent(),
    updated_at: faker.date.recent()
  }
}

const getImages = () => {
  const files = glob.sync('*.jpg', {
    cwd: path.resolve('images'),
    absolute: true
  })

  return files
}

const getCities = () => ([
  [-37.322384, -59.144248],
  [-37.864817, -58.248618],
  [-41.145656, -71.344723],
  [-37.675184, -63.532030]
])

module.exports = Object.freeze({
  getARandomTimezone,
  getNewUser,
  getImages,
  getCities
})
