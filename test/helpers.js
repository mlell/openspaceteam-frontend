export function createBus () {
  const handlers = {}
  return {
    handlers,
    emitted: [],
    $on (event, handler) {
      handlers[event] = handler
    },
    $off (event) {
      delete handlers[event]
    },
    $emit (event, data) {
      this.emitted.push([event, data])
      if (handlers[event]) handlers[event](data)
    }
  }
}

export function createSocket () {
  const handlers = {}
  return {
    handlers,
    emitted: [],
    on (event, handler) {
      handlers[event] = handler
    },
    emit (event, data) {
      this.emitted.push([event, data])
    },
    trigger (event, data) {
      handlers[event](data)
    }
  }
}

export function createComponentContext (component, additions) {
  const context = component.data ? component.data() : {}
  Object.keys(component.methods || {}).forEach((name) => {
    context[name] = component.methods[name].bind(context)
  })
  Object.assign(context, additions)
  context.$set = (target, key, value) => { target[key] = value }
  context.$nextTick = (callback) => callback()
  context.$emit = context.$emit || function () {}
  return context
}

export function installFakeTimers () {
  const original = {
    setTimeout: global.setTimeout,
    setInterval: global.setInterval,
    clearInterval: global.clearInterval
  }
  let nextID = 1
  const timers = []
  global.setTimeout = (callback, delay) => {
    const timer = { id: nextID++, callback, delay, interval: false, cleared: false }
    timers.push(timer)
    return timer.id
  }
  global.setInterval = (callback, delay) => {
    const timer = { id: nextID++, callback, delay, interval: true, cleared: false }
    timers.push(timer)
    return timer.id
  }
  global.clearInterval = (id) => {
    const timer = timers.find((candidate) => candidate.id === id)
    if (timer) timer.cleared = true
  }
  return {
    timers,
    runDelay (delay) {
      timers.filter((timer) => timer.delay === delay && !timer.cleared).forEach((timer) => timer.callback())
    },
    restore () {
      global.setTimeout = original.setTimeout
      global.setInterval = original.setInterval
      global.clearInterval = original.clearInterval
    }
  }
}
