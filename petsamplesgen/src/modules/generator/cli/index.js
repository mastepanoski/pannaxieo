'use strict'

const moment = require('moment-timezone')
const faker = require('faker')
const Joi = require('joi')
const inquirer = require('inquirer')
const cliProgress = require('cli-progress')
const chalk = require('chalk')

const requester = require('../../../infrastructure/requester')
const FBUserRepository = require('../repositories/FBUser.repository')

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

const validInteger = Joi.number().integer().min(1)

const MAX_PROGRESS_SIZE = 100

module.exports = config => [{
  name: 'Generate users, lost and found pets',
  action: async () => {
    const questions = [{
      name: 'totalUsers',
      type: 'number',
      message: 'Enter the number of users to generate:',
      validate: function (value) {
        const done = this.async()

        const { error } = validInteger.validate(value)

        if (!error) {
          done(null, true)
        } else {
          done(new Error('Please enter an integer bigger than 0'), false)
        }
      }
    }]

    const result = await inquirer.prompt(questions)

    const userRepository = FBUserRepository.build({
      globalConfig: config
    })
    const progressBar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic)

    progressBar.start(MAX_PROGRESS_SIZE, 0)

    for (let currentProgress = 0; currentProgress < result.totalUsers; currentProgress++) {
      const userData = getNewUser()
      const savedUser = await userRepository.create({
        email: userData.email,
        displayName: `${userData.first_name} ${userData.last_name}`,
        password: 'tesT_1_2_3_4_5',
        emailVerified: true
      })

      await requester.doPOST({
        endpoint: `${config.petServicesBaseURL}/userprofiles`,
        body: {
          name: savedUser.displayName,
          user_uid: savedUser.uid,
          address: faker.address.streetAddress(),
          phone: faker.phone.phoneNumber()
        }
      })

      progressBar.update(Math.ceil((currentProgress + 1.0) / result.totalUsers) * MAX_PROGRESS_SIZE)
    }

    progressBar.stop()

    console.log(chalk.green('\nThe samples have been generated: '))
    console.log(chalk.green('------------------------'))
  }
}]
