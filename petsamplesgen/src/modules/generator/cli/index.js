'use strict'

const faker = require('faker')
const Joi = require('joi')
const inquirer = require('inquirer')
const cliProgress = require('cli-progress')
const chalk = require('chalk')
const util = require('util')

const requester = require('../../../infrastructure/requester')
const FBUserRepository = require('../repositories/FBUser.repository')

const {
  getNewUser,
  getImages,
  getCities
} = require('./fixture')

const validInteger = Joi.number().integer()

const MAX_PROGRESS_SIZE = 100
const MAX_LOSTPET_PERCENT = 30
const TOTAL_MATCHES_PERCENT = 50

module.exports = config => {
  const images = getImages()

  return [{
    name: 'Generate users, lost and found pets',
    action: async done => {
      let progressBar = null

      try {
        const questions = [{
          name: 'totalUsers',
          type: 'number',
          message: `Enter the number of users to generate (1 - ${images.length}):`,
          validate: function (value) {
            const done = this.async()

            const { error } = validInteger.min(1).max(images.length).validate(value)

            if (!error) {
              done(null, true)
            } else {
              done(new Error(`Please enter an integer bigger than 0 and less or equal to ${images.length}`), false)
            }
          }
        }, {
          name: 'lostPetPercent',
          type: 'number',
          message: `Enter the percent of lost pet to generate (0 - ${MAX_LOSTPET_PERCENT}):`,
          validate: function (value) {
            const done = this.async()

            const { error } = validInteger.min(0).max(MAX_LOSTPET_PERCENT).validate(value)

            if (!error) {
              done(null, true)
            } else {
              done(new Error(`Please enter an integer bigger than or equal to 0 and less or equal to ${MAX_LOSTPET_PERCENT}`), false)
            }
          }
        }]

        const result = await inquirer.prompt(questions)

        progressBar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic)

        progressBar.start(MAX_PROGRESS_SIZE, 0)

        const userRepository = FBUserRepository.build({
          globalConfig: config
        })

        const lostPetQuantity = Math.ceil((result.totalUsers * result.lostPetPercent) / 100)
        const foundPetQuantity = result.totalUsers - lostPetQuantity
        const totalMatchesQuantity = Math.ceil(foundPetQuantity * TOTAL_MATCHES_PERCENT / 100)

        const cities = getCities()

        const savedPets = []
        const mustMatch = []

        for (let currentProgress = 0; currentProgress < result.totalUsers; currentProgress++) {
          const mustBeLostPet = currentProgress < lostPetQuantity
          const mustBeAMatch = currentProgress < (totalMatchesQuantity + lostPetQuantity)

          const userData = getNewUser()

          const savedFBUser = await userRepository.create({
            email: userData.email,
            displayName: `${userData.first_name} ${userData.last_name}`,
            password: process.env.SAMPLE_USER_PASSWORD || 'tesT_1_2_3_4_5', // Use env var or default for testing
            emailVerified: true
          })

          const savedUser = await requester.doPOST({
            endpoint: `${config.petServicesBaseURL}/userprofiles`,
            body: {
              name: savedFBUser.displayName,
              user_uid: savedFBUser.uid,
              address: faker.address.streetAddress(),
              phone: faker.phone.phoneNumber()
            }
          })

          let savedPet = null
          const precommitUrl = `${config.petServicesBaseURL}/pets/${mustBeLostPet ? 'lostpet' : 'foundpet'}`

          try {
            savedPet = await requester.doPOST({
              endpoint: precommitUrl,
              body: {
                user_profile_id: savedUser.id
              },
              files: {
                file: images[mustBeLostPet || !mustBeAMatch ? currentProgress : currentProgress % lostPetQuantity]
              }
            })
          } catch (err) {
            console.error(`Error saving pet with body: ${JSON.stringify({
              user_profile_id: savedUser.id
            })} and files: ${JSON.stringify([
              images[mustBeLostPet || !mustBeAMatch ? currentProgress : currentProgress % lostPetQuantity]
            ])} using endpoint: ${precommitUrl} error: ` + util.inspect(err))

            throw err
          }

          const committedBody = {
            coords: mustBeLostPet || !mustBeAMatch ? cities[currentProgress % cities.length] : cities[(currentProgress % lostPetQuantity) % cities.length],
            pet_type: savedPet.pet_type,
            name: faker.name.firstName(),
            desc: faker.lorem.sentence(),
            user_profile_id: savedPet.user_profile.id,
            notification_date: faker.date.recent()
          }

          let committedPet = null
          const commitUrl = `${config.petServicesBaseURL}/pets/${savedPet.profile_type}/${savedPet.id}`

          try {
            committedPet = await requester.doPUT({
              endpoint: commitUrl,
              body: committedBody
            })
          } catch (err) {
            console.error(`Error commiting pet with body: ${JSON.stringify(committedBody)} using endpoint: ${commitUrl} error: ` + util.inspect(err))

            throw err
          }

          savedPets.push(committedPet)

          if (!mustBeLostPet && mustBeAMatch) {
            mustMatch.push({
              lostPetId: savedPets[currentProgress % lostPetQuantity].id,
              foundPetId: committedPet.id
            })
          }

          progressBar.update(Math.ceil(((currentProgress + 1.0) / result.totalUsers) * MAX_PROGRESS_SIZE))
        }

        console.log('\n')
        console.log(chalk.green('\n------------------------'))
        console.log(chalk.green('\nThe samples have been generated: '))
        console.log(chalk.green(`\nTotal lost pets generated: ${lostPetQuantity}`))
        console.log(chalk.green(`\nTotal found pets generated: ${foundPetQuantity}`))
        console.log(chalk.green(`\nTotal matched pets generated: ${mustMatch.length}`))
        console.log(`\nMatches: ${util.inspect(mustMatch)}`)
        console.log(chalk.green('\n------------------------'))
      } catch (err) {
        console.error(util.inspect(err))
      } finally {
        progressBar.stop()
        done()
      }
    }
  }]
}
