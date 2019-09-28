'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const checkDependencies = require('@quickwire/moduledef/checkDependency')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')

const add = ({ userProfileRepository }) => {
  return userData => actionFactory(async () => {
    if (userData.user_uid) {
      const userPage = await userProfileRepository.find({
        user_uid: userData.user_uid
      })
      if (userPage && userPage.total > 0) {
        triggerValidationError('The user profile already exists.')
      }

      return userProfileRepository.create({
        ...userData,
        suspended: false
      })
    } else {
      triggerValidationError('An user UID must be provided')
    }
  })
}

const update = ({
  userProfileRepository
}) => {
  return userData => actionFactory(async () => {
    const userPage = await userProfileRepository.find({
      id: userData.id
    })
    if (!userPage || !userPage.total) {
      triggerValidationError('The user profile does not exist.')
    }

    return userProfileRepository.update({
      ...userData
    })
  })
}

const remove = ({
  userProfileRepository
}) => ({ id }) => {
  return actionFactory(() => {
    return userProfileRepository.remove(({ id }))
  })
}

const list = ({ userProfileRepository }) => usersSearch => {
  return actionFactory(() => {
    return userProfileRepository.find(usersSearch)
  })
}

module.exports = function ({ userProfileRepository }) {
  checkDependencies({ userProfileRepository })

  return {
    add: add({ userProfileRepository }),
    update: update({ userProfileRepository }),
    remove: remove({ userProfileRepository }),
    list: list({ userProfileRepository })
  }
}
