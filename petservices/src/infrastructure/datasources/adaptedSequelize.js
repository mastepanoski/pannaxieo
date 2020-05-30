'use strict'

const Sequelize = require('sequelize')
const wkx = require('wkx')

Sequelize.GEOMETRY.prototype._stringify = function _stringify (value, options) {
  return `ST_GeomFromText(${options.escape(wkx.Geometry.parseGeoJSON(value).toWkt())})`
}
Sequelize.GEOMETRY.prototype._bindParam = function _bindParam (value, options) {
  return `ST_GeomFromText(${options.bindParam(wkx.Geometry.parseGeoJSON(value).toWkt())})`
}
Sequelize.GEOGRAPHY.prototype._stringify = function _stringify (value, options) {
  return `ST_GeomFromText(${options.escape(wkx.Geometry.parseGeoJSON(value).toWkt())})`
}
Sequelize.GEOGRAPHY.prototype._bindParam = function _bindParam (value, options) {
  return `ST_GeomFromText(${options.bindParam(wkx.Geometry.parseGeoJSON(value).toWkt())})`
}
Sequelize.NAXIEO_FUNCS = {
  distance: (from, to) => `ST_Distance_Sphere(${from},ST_GeomFromText('POINT(${to[1]} ${to[0]})'))`
}

module.exports = Sequelize
