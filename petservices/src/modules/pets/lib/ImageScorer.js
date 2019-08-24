'use strict'

const I_MIN_SCORE = 1
const I_MAX_SCORE = 5
const MIN_SCORE = 0.44

module.exports = {
  calculateScore: (currentClassScore) => {
    if (currentClassScore === 0) {
      return 0
    } else {
      return ((I_MAX_SCORE - I_MIN_SCORE) / (1.0 - MIN_SCORE)) * (currentClassScore - MIN_SCORE) + 1
    }
  }
}
