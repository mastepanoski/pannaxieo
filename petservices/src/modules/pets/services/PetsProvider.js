'use strict'

const checkDependencies = require('@quickwire/moduledef/checkDependency')

const precommit = require('./actions/Pet.precommit')
const commit = require('./actions/Pet.commit')
const list = require('./actions/Pet.list')
const remove = require('./actions/Pet.remove')

module.exports = function ({
  petRepository,
  imageFileRepository,
  petClassifierProvider,
  userProvider
}) {
  checkDependencies({
    userProvider,
    petClassifierProvider,
    petRepository,
    imageFileRepository
  })

  return {
    precommit: precommit({
      userProvider,
      petRepository,
      petClassifierProvider,
      imageFileRepository
    }),
    commit: commit({
      petClassifierProvider,
      petRepository,
      userProvider,
      imageFileRepository
    }),
    list: list({
      petRepository,
      userProvider,
      imageFileRepository
    }),
    remove: remove({
      petRepository,
      imageFileRepository
    })
  }
}
