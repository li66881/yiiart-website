import test from "node:test"
import assert from "node:assert/strict"
import { resolveBrowseGroup, artworkTones, getArtworkTone, groupArtworks } from "./artwork-curation"

test("assigns one curation tone without inferring colour from unknown data", () => {
  assert.equal(getArtworkTone(["Neutral", "Green"]), "Greens")
  assert.equal(getArtworkTone(["Earth Tone", "Pink"]), "Earth tones")
  assert.equal(getArtworkTone(["Multicolor"]), "Multicolour")
  assert.equal(getArtworkTone(["Grey"]), "Monochrome")
  assert.equal(getArtworkTone([], "afternoon2"), "Multicolour")
  assert.equal(getArtworkTone(["constructor", "Unknown"]), "Unclassified")
})

test("keeps every work in exactly one visible group and preserves the supplied sort within groups", () => {
  const works = [
    { id: "green-1", colors: ["Green"] },
    { id: "neutral", colors: ["Neutral"] },
    { id: "green-2", colors: ["Neutral", "Green"] },
    { id: "untagged", colors: [] },
  ]
  const groups = groupArtworks(works, (work) => getArtworkTone(work.colors), artworkTones)
  assert.deepEqual(groups.map(({ name }) => name), ["Neutrals", "Greens", "Unclassified"])
  assert.deepEqual(groups.flatMap(({ items }) => items.map(({ id }) => id)), ["neutral", "green-1", "green-2", "untagged"])
})

test("unfiltered browsing keeps the full catalogue and explicit empty groups stay empty", () => {
  const groups = [{name: "Neutrals", items: [1,2]}, {name: "Greens", items: [3]}]
  assert.equal(resolveBrowseGroup(groups), undefined)
  assert.equal(resolveBrowseGroup(groups, ""), undefined)
  assert.deepEqual(resolveBrowseGroup(groups, "Greens")?.items, [3])
  assert.deepEqual(resolveBrowseGroup(groups, "Blues")?.items, [])
})
