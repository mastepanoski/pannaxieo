'use strict'

const path = require('path')
const glob = require('glob')

module.exports = function (config) {
  const audits = new Map()
  const getAuditKey = contract => `${contract.resource}:${contract.method}`

  const registerToAudit = contract => {
    if (!contract) {
      return
    }

    if (Array.isArray(contract)) {
      contract.forEach(registerToAudit)
    } else {
      const auditKey = getAuditKey(contract)
      let auditActions = audits.get(auditKey)

      if (!auditActions) {
        auditActions = []
      }

      auditActions = auditActions.concat(contract.auditActions)
      audits.set(auditKey, auditActions)
    }
  }

  return {
    /**
     * Inicializa el auditor de contratos de servicios.
     */
    init: () => {
      const contracts = glob.sync('**/audits/index.js', {
        cwd: path.resolve('src', 'modules'),
        absolute: true
      })
      contracts.forEach(cFile => registerToAudit(require(cFile)))
    },
    /**
     * Solicita auditar una request de un servicio.
     *
     * @param {object} - auditReq, { resource: String, method: String, params: Object }
     * @returns {object} - result === true si es aprobado, false en caso contrario
     */
    checkAuditReq: async (auditReq) => {
      const auditKey = getAuditKey(auditReq)
      const auditActions = audits.get(auditKey)

      if (auditActions && auditActions.length) {
        const results = await Promise.all(auditActions.map(action => action({
          config,
          params: auditReq.params
        })))

        return results.reduce((prev, current) => {
          prev.result = prev.result && current.result
          if (current.message && current.message.length) {
            prev.messages.push(current.message)
          }
          return prev
        }, {
          result: true,
          messages: []
        })
      } else {
        return {
          result: true,
          messages: []
        }
      }
    }
  }
}
