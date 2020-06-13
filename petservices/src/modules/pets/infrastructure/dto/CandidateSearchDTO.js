'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  lost_pet_id: Joi.string().max(36).required().description('Pet system ID'),
  offset: Joi.number().integer().min(0).optional().description('Page number. Default 0.'),
  page: Joi.number().integer().min(1).optional().description('Page number. Default null.'),
  limit: Joi.number().integer().min(1).optional().description('Total items by page. Default 10.')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
