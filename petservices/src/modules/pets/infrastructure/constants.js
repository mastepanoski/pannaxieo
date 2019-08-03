'use strict'

module.exports = Object.freeze({
  DRAFTED_PET_STATE: 'drafted',
  VALID_PET_STATES: [
    this.DRAFTED_PET_STATE,
    'commited',
    'profiled',
    'resolved',
    'removed'
  ],
  VALID_PET_PROFILE_TYPES: [
    'lostpet',
    'foundpet'
  ],
  VALID_PET_TYPES: [
    'dog',
    'cat'
  ]
})
