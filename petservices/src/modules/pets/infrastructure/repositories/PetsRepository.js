'use strict'

class PetsRepository {
  constructor (context) {
    this._context = context
  }

  async find () {

  }
}

module.exports = {
  build: context => new PetsRepository(context)
}
