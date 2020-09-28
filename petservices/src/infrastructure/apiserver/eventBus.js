'use strict'

const nats = require('nats')

const TIMEOUT = 10 * 1000 // 10s
const COMPARED_RESULT_QUEUE = 'pannaxieo.comparedResults'
const PUBLISHED_RESULT_QUEUE = 'pannaxieo.featuredResults'

module.exports = config => {
  const nc = nats.connect({
    name: 'Pan.Naxieo PetServices EventBus Client',
    url: config.eventBus.host,
    json: true,
    timeout: TIMEOUT
    // pingInterval: 20*1000, //20s
    // maxPingOut: 5,
    // noEcho: true,
    // pedantic: true,
    // verbose: true
  })

  nc.on('connect', () => {
    console.log(`[${Date.now()}] - Connected to ${nc.currentServer.url.host}`)
  })

  nc.on('error', err => {
    console.error(`[${Date.now()}] - Error [' + nc.currentServer + ']: ${err}`)
  })

  const subscriptions = []

  return Object.freeze({
    subscribeComparedResult: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.COMPARED_PET_EVENT, {
          queue: COMPARED_RESULT_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    subscribeFeaturedResult: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.PUBLISHED_PET_EVENT, {
          queue: PUBLISHED_RESULT_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    publishFeature: ({
      image_url: imageUrl,
      profile_id: profileId,
      profile_type: profileType
    }) => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.PUBLISHING_PET_EVENT,
        {
          imageUrl,
          profileId,
          profileType
        },
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    calculateFeatureGroupScore: ({
      main_profile_id: mainProfileId,
      main_profile_type: mainProfileType,
      links
    }) => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.COMPARING_PET_EVENT,
        {
          mainProfileId,
          mainProfileType,
          links
        },
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    stopAll: () => new Promise(resolve => {
      nc.flush(() => {
        nc.close()
        console.log('EventBus closed.')
        resolve()
      })
    }),
    cleanAll: () => new Promise(resolve => {
      nc.flush(() => {
        resolve()
      })
    }),
    unsubscribeAll: () => {
      subscriptions.forEach(sub => nc.unsubscribe(sub))
    }
  })
}
