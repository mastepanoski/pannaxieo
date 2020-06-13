'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const paginator = require('@quickwire/datasources/paginatorUtility')
const prepareConds = require('@quickwire/datasources/prepareCondsUtility')

const {
  normalizeId,
  normalizeRepoData: normalizeResult
} = require('@naxieo_petservices/src/lib/utils/dataNormalizers')

module.exports = {
  build: function (context) {
    const userProfile = require('../entities/UserProfile').build(context.globalConfig.db.connection)

    async function create (data) {
      try {
        const savedProfile = await userProfile.create(
          data,
          {
            logging: context.globalConfig.logging
          }
        )

        return normalizeResult(savedProfile)
      } catch (err) {
        if (err.message.indexOf('ValidationError') >= 0) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }
    }

    async function remove ({
      id = null,
      user_uid: userUid = null
    }) {
      if (!id && !userUid) {
        triggerValidationError('You should pass the ID or user UID from the user profile')
      }

      const where = {
        [id ? 'id' : 'user_uid']: normalizeId(id) || userUid
      }

      const toRemove = await userProfile.findOne({
        logging: context.globalConfig.logging,
        where
      })

      if (!toRemove) {
        triggerValidationError('The user profile was not found')
      }

      await userProfile.destroy({
        logging: context.globalConfig.logging,
        where
      })

      return normalizeResult(toRemove)
    }

    async function update ({ id, ...restData }) {
      const toUpdate = await userProfile.findOne({
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      if (!toUpdate) {
        triggerValidationError('The user profile does not exist')
      }

      await userProfile.update(restData, {
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      const updated = await userProfile.findOne({
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      return normalizeResult(updated)
    }

    async function find ({
      id = null,
      user_uid: userUid = null,
      ids = null,
      user_uids: userUids = null,
      page = null,
      offset = 0,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      if (page) {
        offset = paginator.calculateOffset(page, limit)
      } else {
        page = paginator.calculatePage(offset, limit)
      }

      let opts = {
        limit,
        offset,
        logging: context.globalConfig.logging
      }

      if (id) {
        opts = prepareConds(opts, 'id', Op.eq, normalizeId(id))
      }

      if (userUid) {
        opts = prepareConds(opts, 'user_uid', Op.eq, userUid)
      }

      if (ids && ids.length) {
        opts = prepareConds(opts, 'id', Op.in, ids.map(normalizeId))
      }

      if (userUids && userUids.length) {
        opts = prepareConds(opts, 'user_uid', Op.in, userUids)
      }

      const result = await userProfile.findAndCountAll(opts)
      const collection = result.rows.map(normalizeResult)

      return {
        total: result.count,
        offset,
        page,
        limit,
        collection
      }
    }

    return Object.freeze({
      create,
      remove,
      update,
      find
    })
  }
}
