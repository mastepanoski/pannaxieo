'use strict'

/* const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants') */
const {
  doPUT,
  defineShape,
  acceptBody,
  acceptParams,
  identityParamMap,
  fromUrlToDTOParam
} = require('@quickwire/moduledef/endpointBuilder')

const candidateSelectionDTOSpec = require('../../dto/CandidateSelectionDTO')
const petConnDTOSpec = require('../../dto/PetConnDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPUT('/candidates/{lostPetId}', defineShape(
    acceptParams([
      fromUrlToDTOParam('lostPetId', 'lost_pet_id')
    ]),
    acceptBody(Object.keys(petConnDTOSpec.schema).filter(key => key !== 'lost_pet_id').map(identityParamMap))
  )({
    inputDTO: candidateSelectionDTOSpec,
    outputDTO: petConnDTOSpec,
    info: {
      description: 'Endpoint to select an action over two candidates (lost-found)',
      notes: ['This endpoint allows to match/discard/undo a relationship over two candidates'],
      tags: ['api', 'pets']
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
    /* let petProvider = null

    try {
      petProvider = context.getDependency('PetsProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /candidates/{lostPetId} [PUT]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    } */

    /* return new Promise((resolve, reject) => {
      petProvider.commit({
        user_profile_id: inputDTO.user_profile_id,
        profile_type: inputDTO.profile_type,
        id: inputDTO.id,
        pet_type: inputDTO.pet_type,
        name: inputDTO.name,
        desc: inputDTO.desc,
        lat: inputDTO.coords[0],
        lon: inputDTO.coords[1],
        notification_date: inputDTO.notification_date
      }).on(
        SERVICE_SUCCESS, pet => {
          if (petDTOSpec.validate(pet)) {
            resolve(responseBuilder.makeSuccess(pet))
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
    }) */

    return Promise.resolve()
  }))
}
