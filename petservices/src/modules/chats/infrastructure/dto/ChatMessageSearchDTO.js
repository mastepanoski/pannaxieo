'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().optional().description('ID del mensaje'),
  found_pet_id: Joi.string().required().description('Found Pet ID'),
  lost_pet_id: Joi.string().required().description('Lost Pet ID'),
  offset: Joi.number().integer().min(0).optional().description('Offset number. Default 0.'),
  page: Joi.number().integer().min(1).optional().description('Page number. Default null'),
  limit: Joi.number().integer().min(1).optional().description('Total items by page. Default 10'),
  sort: Joi.string().valid('desc', 'asc', null).description('This filter indicates how to order the messages based on the creation date (desc by default)')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
