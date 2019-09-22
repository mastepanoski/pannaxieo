'use strict'

const Joi = require('@hapi/joi')
const extendDTO = require('@quickwire/moduledef/extendDTO')
const pet = require('./PetDTO')

const schema = {
  score: Joi.number().min(0).required().description('Classification image score')
}

module.exports = extendDTO(pet.schema, schema)
