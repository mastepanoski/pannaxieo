'use strict'

/**
 * This repository allows to create and find users on Firebase.
 */

const fbAdmin = require('firebase-admin')
const { triggerValidationError } = require('../../../infrastructure/normalizeError')
const paginator = require('../../../infrastructure/paginatorUtility')

const extractData = data => data && data.toJSON ? data.toJSON() : data

module.exports = {
  build: function (context) {
    /**
     * @see: https://firebase.google.com/docs/auth/admin/manage-users?hl=es-419
     */
    if (!fbAdmin.isMock && context.globalConfig.firebaseConfig.serviceAccount) {
      if (fbAdmin.apps.length === 0) {
        fbAdmin.initializeApp({
          credential: fbAdmin.credential.cert(context.globalConfig.firebaseConfig.serviceAccount),
          databaseURL: context.globalConfig.firebaseConfig.databaseURL
        })
      }
    } else {
      if (fbAdmin.isMock) {
        fbAdmin.initializeApp({})
      }
    }

    function isAuthErr (err) {
      return err.code && err.code.indexOf('auth/') >= 0
    }

    function isNotFoundErr (err) {
      return err.code && err.code.indexOf('auth/user-not-found') >= 0
    }

    async function create (data) {
      let merged = {
        email: null,
        emailVerified: false,
        phoneNumber: null,
        password: null,
        displayName: null,
        photoURL: null,
        disabled: false,
        ...data
      }

      merged = Object.keys(merged).filter(key => merged[key]).reduce((res, cur) => {
        res[cur] = merged[cur]
        return res
      }, {})

      try {
        const savedData = await fbAdmin.auth().createUser(merged)

        return extractData(savedData)
      } catch (err) {
        /**
         * @see: https://firebase.google.com/docs/auth/admin/errors
         */
        if (isAuthErr(err)) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }
    }

    async function find ({
      id = null,
      email = null,
      phone = null,
      page = 1,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE
      page = page || 1

      const result = {
        total: 0,
        page,
        limit,
        collection: []
      }

      try {
        if (id) {
          const currentUser = await fbAdmin.auth().getUser(id)
          result.collection.push(extractData(currentUser))
          result.total = 1
        } else if (email) {
          const currentUser = await fbAdmin.auth().getUserByEmail(email)
          result.collection.push(extractData(currentUser))
          result.total = 1
        } else if (phone) {
          const currentUser = await fbAdmin.auth().getUserByPhoneNumber(phone)
          result.collection.push(extractData(currentUser))
          result.total = 1
        } else {
          let pageToken = null
          let listUsersResult = null
          let currentPage = 1

          do {
            listUsersResult = await fbAdmin.auth().listUsers(limit, pageToken)
            if (currentPage === page) {
              listUsersResult.users.forEach(function (userRecord) {
                result.collection.push(extractData(userRecord))
                result.total++
              })
            } else {
              result.total += listUsersResult.users.length
            }
            currentPage++
            pageToken = listUsersResult.pageToken
          } while (pageToken)
        }
      } catch (err) {
        /**
         * @see: https://firebase.google.com/docs/auth/admin/errors
         */
        if (isNotFoundErr(err)) {
          result.total = 0
          result.collection = []
        } else {
          throw err
        }
      }

      if (paginator.calculateTotalPages(result.total, limit) < page) {
        result.collection = []
      }

      return result
    }

    async function remove ({ id }) {
      if (!id) {
        triggerValidationError('Debes suministrar el ID del usuario')
      }

      let currentUser = null

      try {
        const currentUserPage = await this.find({ id })

        if (currentUserPage.total) {
          currentUser = currentUserPage.collection[0]
          await fbAdmin.auth().deleteUser(id)
        }
      } catch (err) {
        /**
         * @see: https://firebase.google.com/docs/auth/admin/errors
         */
        if (isAuthErr(err)) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }

      return currentUser
    }

    async function update (userId, data) {
      try {
        const { id, uid, ...rest } = data
        const toSave = Object.keys(rest).filter(key => rest[key]).reduce((res, cur) => {
          res[cur] = rest[cur]
          return res
        }, {})

        const userRecord = await fbAdmin.auth().updateUser(userId, toSave)
        return extractData(userRecord)
      } catch (err) {
        /**
         * @see: https://firebase.google.com/docs/auth/admin/errors
         */
        if (isAuthErr(err)) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }
    }

    return Object.freeze({
      create,
      find,
      update,
      remove
    })
  }
}
