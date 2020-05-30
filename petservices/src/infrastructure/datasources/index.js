'use strict'
const Config = require('./config')
const Sequelize = require('./adaptedSequelize')

module.exports = (debug) => ({
  connection: new Sequelize(Config.database, Config.username, Config.password, {
    host: Config.host,
    dialect: Config.dialect,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: debug ? console.log : () => { }
  })
})
