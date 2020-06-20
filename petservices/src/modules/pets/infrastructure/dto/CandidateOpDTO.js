'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_CONN_OPS
} = require('../constants')

const schema = {
  lost_pet_id: Joi.string().required().description('Lost Pet system ID'),
  action: Joi.string().valid(...VALID_CONN_OPS).required().description('Selection type'),
  candidate_id: Joi.string().required().description('Found Pet system ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
