import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fly, makeCourse, TOTAL } from '../src/game.js'

test('every checkpoint has exactly one safe lane', () => {
  for (const random of [() => 0, () => 0.5, () => 0.9999]) {
    const course = makeCourse(random)
    assert.equal(course.length, TOTAL)
    assert.ok(course.every(row => row.filter(lane => lane === 'Clear').length === 1))
  }
})

test('a perfect run scores twelve and obstacles score zero', () => {
  const course = makeCourse(() => 0.5)
  let run = { turn: 0, score: 0 }
  for (let index = 0; index < TOTAL; index++) {
    run = fly(course, run.turn, 1, run.score)
  }
  assert.deepEqual(run, { turn: TOTAL, result: 'Clear', score: TOTAL })
  assert.deepEqual(fly(course, 0, 0, 0), { turn: 1, result: 'Radio tower', score: 0 })
})
