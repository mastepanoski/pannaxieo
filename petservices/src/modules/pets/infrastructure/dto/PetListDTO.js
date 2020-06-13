'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const pet = require('./PetDTO')

const schema = {
  total: Joi.number().integer().min(0).required().description('Total filtered pets'),
  offset: Joi.number().integer().min(0).required().description('Current offset'),
  page: Joi.number().integer().min(1).required().description('Current page'),
  limit: Joi.number().integer().min(1).required().description('Total pets by collection'),
  collection: Joi.array().items(pet.schema).description('Pets on this page')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
