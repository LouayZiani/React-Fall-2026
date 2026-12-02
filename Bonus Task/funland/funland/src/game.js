export const LANES = ['Left', 'Middle', 'Right']
export const TOTAL = 12

export function makeCourse(random = Math.random) {
  return Array.from({ length: TOTAL }, (_, index) => {
    const safe = Math.floor(random() * LANES.length)
    const penalty = index % 2 ? 'Snowbank' : 'Radio tower'
    return LANES.map((_, lane) => lane === safe ? 'Clear' : penalty)
  })
}

export function fly(course, turn, lane, score) {
  const clear = course[turn][lane] === 'Clear'
  return { score: score + Number(clear), result: course[turn][lane], turn: turn + 1 }
}
