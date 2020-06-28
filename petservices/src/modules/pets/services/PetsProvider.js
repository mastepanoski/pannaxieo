'use strict'

const checkDependencies = require('@quickwire/moduledef/checkDependency')

const precommit = require('./actions/Pet.precommit')
const commit = require('./actions/Pet.commit')
const list = require('./actions/Pet.list')
const remove = require('./actions/Pet.remove')
const candidateOp = require('./actions/candidates/Candidate.op')
const candidateList = require('./actions/candidates/Candidate.list')
const matchedList = require('./actions/candidates/Candidate.matchedList')

module.exports = function ({
  petRepository,
  petConnRepository,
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
    }),
    candidates: {
      executeOp: candidateOp({
        petRepository,
        petConnRepository,
        imageFileRepository
      }),
      list: candidateList({
        petRepository,
        petConnRepository,
        imageFileRepository
      }),
      matchedList: matchedList({
        petRepository,
        petConnRepository,
        imageFileRepository
      })
    }
  }
}
