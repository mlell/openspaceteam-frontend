import assert from 'assert'
import GameField from '@/components/objects/GameField.vue'
import { createComponentContext } from '../helpers.js'

describe('GameField control translation, progress, and hazard gestures', () => {
  it('translates controls into socket command payloads, preserving zero values', () => {
    const emitted = []
    const context = createComponentContext(GameField, {
      $io: { emit: (...args) => emitted.push(args) }
    })
    context.sendCommand({ name: 'Ignition' })
    context.sendCommand({ name: 'Thrust' }, 0)
    context.setButtonsSlider({ name: 'Thrust' }, 1)

    assert.deepStrictEqual(emitted, [
      ['command', { name: 'Ignition' }],
      ['command', { name: 'Thrust', value: 0 }]
    ])
    assert.strictEqual(context.status.Thrust, 1)
  })

  it('reports the next circular slider value while approaching it', () => {
    const context = createComponentContext(GameField)
    assert.strictEqual(context.circularSliderValue(0), 0)
    assert.strictEqual(context.circularSliderValue(29), 3)
    assert.strictEqual(context.circularSliderValue(30), 3)
    assert.strictEqual(context.circularSliderValue(39), 4)
  })

  it('decrements and clamps progress while applying threshold colours', () => {
    const context = createComponentContext(GameField, {
      $refs: { progress: { style: {} } }
    })
    context.instruction.time = 1
    context.progressBar.progress = 5.1
    context.updateProgressBar()
    assert.strictEqual(context.$refs.progress.style.backgroundColor, '#f63a0f')
    context.progressBar.progress = 0.1
    context.updateProgressBar()
    assert.strictEqual(context.progressBar.progress, 0)
    assert.strictEqual(context.$refs.progress.style.width, '0%')
  })

  it('recognizes fast pointer movement and only a sub-250ms Enter pair', () => {
    const originalNow = Date.now
    let now = 1000
    Date.now = () => now
    const defeats = []
    const context = createComponentContext(GameField, {
      sendAsteroidDefeatThrottled: () => defeats.push('asteroid'),
      sendBlackHoleDefeatThrottled: () => defeats.push('black-hole')
    })
    try {
      context.asteroid({ clientX: 0, clientY: 0 })
      now = 1001
      context.asteroid({ clientX: 20, clientY: 0 })
      context.blackHole()
      now = 1249
      context.blackHole()
      now = 1499
      context.blackHole()
      assert.deepStrictEqual(defeats, ['asteroid', 'black-hole'])
    } finally {
      Date.now = originalNow
    }
  })
})
