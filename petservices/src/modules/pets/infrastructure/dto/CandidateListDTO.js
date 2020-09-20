'use strict'

const Joi = require('joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const candidate = require('./CandidateDTO')

const schema = {
  collection: Joi.array().items(candidate.schema).description('Candidates on this page')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
