'use strict'

const faker = require('faker')
const moment = require('moment-timezone')

module.exports = {
  getARandomTimezone: () => {
    const timezones = moment.tz.names()
    return timezones[faker.random.number({
      min: 0,
      max: timezones.length - 1
    })]
  }
}
