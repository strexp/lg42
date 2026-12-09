import type { CommunityDescriptor, CommunityMeta, CommunityType, CommunityValue } from '~/types/api'

type MappingTable = Record<string, Record<string, string>>
type MatchValues = Array<number | string>

interface CommunityIndex {
  exact: Map<string, CommunityMeta>
  patterns: { pattern: number[]; item: CommunityMeta }[]
  strings: Map<string, CommunityMeta>
}

export type CommunityMatcher = (
  value: CommunityValue,
  type: CommunityType
) => CommunityMeta | undefined

const COMMUNITY_TYPES: CommunityType[] = ['communities', 'ext_communities', 'large_communities']

function fillTemplate(
  item: CommunityMeta,
  values: MatchValues,
  mappings: MappingTable
): CommunityMeta {
  if (!item.template) return item

  let title = item.title

  for (const [placeholderKey, templateConfig] of Object.entries(item.template)) {
    const placeholder = `{${placeholderKey}}`
    if (!title.includes(placeholder)) continue

    const value = values[templateConfig.source - 1]
    if (value === undefined) continue

    let replacement = String(value)
    if (templateConfig.mapping) {
      const mapping = mappings[templateConfig.mapping]
      const mappedValue = mapping?.[replacement] ?? mapping?.[replacement.padStart(3, '0')]
      if (mappedValue !== undefined) {
        replacement = mappedValue
      }
    }

    title = title.replaceAll(placeholder, replacement)
  }

  return title === item.title ? item : { ...item, title }
}

function buildIndex(items: CommunityMeta[]): CommunityIndex {
  const index: CommunityIndex = {
    exact: new Map(),
    patterns: [],
    strings: new Map()
  }

  for (const item of items) {
    const value = item.community

    if (Array.isArray(value)) {
      if (value.includes(-1)) {
        index.patterns.push({ pattern: value, item })
      } else {
        index.exact.set(JSON.stringify(value), item)
      }
    } else if (typeof value === 'string') {
      index.strings.set(value, item)
    }
  }

  return index
}

/**
 * Build a reusable community matcher from the loaded descriptor and mappings.
 * Supports exact matches, `-1` wildcards and template placeholders.
 */
export function createCommunityMatcher(
  descriptor: CommunityDescriptor,
  mappings: MappingTable
): CommunityMatcher {
  const indexes = new Map<CommunityType, CommunityIndex>()

  for (const type of COMMUNITY_TYPES) {
    indexes.set(type, buildIndex(descriptor[type] ?? []))
  }

  return (value, type) => {
    const index = indexes.get(type)
    if (!index) return undefined

    if (typeof value === 'string') {
      const item = index.strings.get(value)
      return item ? fillTemplate(item, [value], mappings) : undefined
    }

    const exact = index.exact.get(JSON.stringify(value))
    if (exact) return fillTemplate(exact, value, mappings)

    const patternMatch = index.patterns.find(
      ({ pattern }) =>
        pattern.length === value.length &&
        pattern.every((part, i) => part === -1 || part === value[i])
    )

    return patternMatch ? fillTemplate(patternMatch.item, value, mappings) : undefined
  }
}
