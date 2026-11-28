'use strict'

global.window = {
  navigator: {
    userAgent: 'node.js'
  },
  addEventListener: function () {},
  removeEventListener: function () {},
  location: {
    href: 'http://example.test/lobby/ABC',
    replace: function () {}
  }
}
global.document = {
  querySelector: function () { return null },
  getElementsByTagName: function () {
    return [{ appendChild: function () {} }]
  },
  createElement: function () {
    return {
      style: {},
      setAttribute: function () {},
      appendChild: function () {}
    }
  },
  createTextNode: function () { return {} }
}
