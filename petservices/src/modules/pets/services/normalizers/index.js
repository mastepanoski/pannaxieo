'use strict'

module.exports = {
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
