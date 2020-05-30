'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  FORM_TYPE,
  consumes,
  doPOST,
  defineShape,
  acceptFiles,
  acceptParams,
  identityParamMap,
  fromUrlToDTOParam,
  getUploadFileData
} = require('@quickwire/moduledef/endpointBuilder')

const petCreateDTOSpec = require('../../dto/PetCreateDTO')
const scoredPetDTOSpec = require('../../dto/ScoredPetDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPOST('/pets/{profileType}/users/{userProfileId}', defineShape(
    consumes([FORM_TYPE]),
    acceptParams([
      fromUrlToDTOParam('profileType', 'profile_type'),
      fromUrlToDTOParam('userProfileId', 'user_profile_id')
    ]),
    acceptFiles(
      [
        identityParamMap('file')
      ],
      1024 * 1024 * 4 /* Filesize limit 4MB */
    )
  )({
    inputDTO: petCreateDTOSpec,
    outputDTO: scoredPetDTOSpec,
    info: {
      description: 'Endpoint to create an initial pet profile',
      notes: ['This endpoint allows to create a precommitted profile with only a photography'],
      tags: ['api', 'pets', 'profiles']
    }
  }), async ({
    inputDTO,
    responseBuilder
  }
  /**
   * Si es requerido puede definirse un segundo parámetro,
   * en el cual se recibirán parámetros de la resquest,
   * como ser la versión de la API ,{ version }
   */
  ) => {
    let petProvider = null

    try {
      petProvider = context.getDependency('PetsProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /pets/{profileType}/users/{userProfileId} [POST]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    const fileData = getUploadFileData(inputDTO.file)

    return new Promise((resolve, reject) => {
      petProvider.precommit({
        user_profile_id: inputDTO.user_profile_id,
        profile_type: inputDTO.profile_type,
        stream: inputDTO.file,
        filename: fileData.filename
      }).on(
        SERVICE_SUCCESS, scoredPet => {
          if (scoredPetDTOSpec.validate(scoredPet)) {
            resolve(responseBuilder.makeSuccess(scoredPet))
          } else {
            reject(responseBuilder.makeImplementationError(BAD_OUTPUT_DTO))
          }
        }
      ).on(
        SERVICE_ERROR, error => {
          reject(responseBuilder.makeInternalError(error))
        }
      ).on(
        SERVICE_VALIDATION_ERROR, error => {
          reject(responseBuilder.makeValidationError(error))
        }
      )
    })
  }))
}
