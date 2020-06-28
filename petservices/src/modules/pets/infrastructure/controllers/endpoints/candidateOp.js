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

const candidateOpDTOSpec = require('../../dto/CandidateOpDTO')
const candidateDTOSpec = require('../../dto/CandidateDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPUT('/candidates/{lostPetId}', defineShape(
    acceptParams([
      fromUrlToDTOParam('lostPetId', 'lost_pet_id')
    ]),
    acceptBody(Object.keys(candidateOpDTOSpec.schema).filter(key => key !== 'lost_pet_id').map(identityParamMap))
  )({
    inputDTO: candidateOpDTOSpec,
    outputDTO: candidateDTOSpec,
    info: {
      description: 'Endpoint to match/unmatch/discard/confirm matching/confirm discards over two pet profiles',
      notes: ['This endpoint allows to execute operation over pet profile connections'],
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
      console.error('Error al definir el endpoint /candidates/{lostPetId} [PUT]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      petProvider.candidates.executeOp(inputDTO.action, {
        lost_pet_id: inputDTO.lost_pet_id,
        found_pet_id: inputDTO.candidate_id
      }).on(
        SERVICE_SUCCESS, petConn => {
          if (candidateDTOSpec.validate(petConn)) {
            resolve(responseBuilder.makeSuccess(petConn))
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
