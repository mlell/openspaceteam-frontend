'use strict'

module.exports = function (source) {
  return require('babel-core').transform(source, {
    babelrc: false,
    presets: [
      [require('babel-preset-env'), { modules: 'commonjs' }],
      require('babel-preset-stage-2')
    ]
  }).code
}
