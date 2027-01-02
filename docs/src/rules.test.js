import { readFile } from 'node:fs/promises'
import { describe, expect, test } from 'vitest'
import { analyze, isValidRulesData } from './isitcg.js'

const rootRules = JSON.parse(
  await readFile(new URL('../../ingredientrules.json', import.meta.url), 'utf8'),
)

describe('ingredient rules data', () => {
  test('the source-of-truth rules have the expected shape', () => {
    expect(isValidRulesData(rootRules)).toBe(true)
    expect(new Set(rootRules.Rules.map(rule => rule.Name)).size)
      .toBe(rootRules.Rules.length)
  })

  const botanical = 'Botanical Ingredients - Extracts and Oils'
  test.each([
    ['Bertholletia Excelsa Oil', botanical],
    ['Bertholletia Excelsa Seed Oil', botanical],
    ['Brazil Nut Oil', botanical],
    ['Hydrogenated Farnesene', 'Verified - Okay'],
    ['C13-15 Alkane', 'Verified - Okay'],
    ['Hydroxypropyltrimonium Hydrolyzed Wheat Protein', 'Proteins'],
  ])('%s matches only %s', (ingredient, category) => {
    const { matches } = analyze('', ingredient, rootRules.Rules)
    expect(matches.map(rule => rule.Name)).toEqual([category])
  })
})
