'use strict'

module.exports = dependencies => {
  for (const dependency of Object.keys(dependencies)) {
    if (!dependencies[dependency]) {
      throw new Error(`Se debe definir la dependencia: [${dependency}]`)
    }
  }
}
