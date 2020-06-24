'use strict'

module.exports = {
  normalizeConn: ({
    /* eslint camelcase: off */
    lost_pet_id,
    found_pet_id,
    c_state,
    distance,
    created_at,
    updated_at
  }) => ({
    lost_pet_id,
    found_pet_id,
    c_state,
    distance,
    created_at,
    updated_at
  }),
  normalizePet: imageFileRepository => async ({
    /* eslint camelcase: off */
    image_file_id,
    user_profile_id,
    userProfile,
    ...pet
  }) => {
    let imageFile = null

    if (image_file_id) {
      const imageFilePage = await imageFileRepository.find({
        id: image_file_id
      })
      imageFile = imageFilePage.total ? imageFilePage.collection[0].filename : null
    }

    return {
      ...pet,
      user_profile: userProfile ? {
        id: userProfile.id,
        name: userProfile.name,
        phone: userProfile.phone,
        user_uid: userProfile.user_uid,
        address: userProfile.address
      } : null,
      image_file: imageFile
    }
  }
}
