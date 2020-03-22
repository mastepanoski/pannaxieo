'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  doPUT,
  defineShape,
  acceptBody,
  acceptParams,
  identityParamMap,
  fromUrlToDTOParam
} = require('@quickwire/moduledef/endpointBuilder')

const petCommitDTOSpec = require('../../dto/PetCommitDTO')
const petDTOSpec = require('../../dto/PetDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPUT('/pets/{profileType}/{id}', defineShape(
    acceptParams([
      fromUrlToDTOParam('profileType', 'profile_type'),
      identityParamMap('id')
    ]),
    acceptBody([
      identityParamMap('coords'),
      identityParamMap('pet_type'),
      identityParamMap('name'),
      identityParamMap('desc'),
      identityParamMap('user_profile_id'),
      identityParamMap('notification_date')
    ])
  )({
    inputDTO: petCommitDTOSpec,
    outputDTO: petDTOSpec,
    info: {
      description: 'Endpoint to commit an existing pet profile',
      notes: ['This endpoint allows to commit an existing profile providing additional profiling data'],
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
      console.error('Error al definir el endpoint /pets/{profileType}/{id} [PUT]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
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
    })
  }))
}
