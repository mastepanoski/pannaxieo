'use strict'

class ModelBuilder {
  constructor (tableName, attributes, options) {
    this.tableName = tableName
    this.attributes = attributes
    this.options = options
  }

  build (connection) {
    if (typeof connection.define !== 'undefined') {
      return connection.define(this.tableName, this.attributes, this.options)
    } else {
      return null
    }
  }
}

module.exports = ModelBuilder
