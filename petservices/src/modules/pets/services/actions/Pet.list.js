'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')
const {
  normalizePet
} = require('../normalizers')

module.exports = ({
  petRepository,
  userProvider,
  imageFileRepository
}) => ({
  id = null,
  pet_type: petType = null,
  profile_type: profileType = null,
  pet_state: petState = null,
  user_uid: userUid = null,
  user_profile_id: userProfileId = null,
  page = 1,
  limit = 10
}) => {
  return actionFactory(async () => {
    if (userUid && !userProfileId) {
      const userPage = await actionPromisify(userProvider.list)({
        user_uid: userUid
      })

      if (!userPage || !userPage.total) {
        return {
          total: 0,
          page,
          limit,
          collection: []
        }
      }

      userProfileId = userPage.collection[0].id
    }

    let petPage = await petRepository.find({
      id,
      pet_type: petType,
      profile_type: profileType,
      pet_state: petState,
      user_profile_id: userProfileId,
      page,
      limit
    })

    if (petPage.total) {
      petPage = {
        ...petPage,
        collection: await Promise.all(petPage.collection.map(normalizePet(imageFileRepository)))
      }
    }

    return petPage
  })
}
