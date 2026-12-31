import test from "node:test"
import assert from "node:assert/strict"
import { orderedGroups } from "./home-selection"

test("curation keeps the editor order and skips unavailable and repeated paintings", () => {
  const catalog = ["a", "b", "c"].map(_id => ({ _id }))
  const groups = orderedGroups({ groups: [
    { _key: "first", title: "First", ids: ["c", "missing", "b"] },
    { _key: "empty", title: "Empty", ids: ["b"] },
    { _key: "last", title: "Last", ids: ["a"] },
  ] }, catalog)
  assert.deepEqual(groups.map(g => g.works.map(w => w._id)), [["c", "b"], ["a"]])
  assert.deepEqual(orderedGroups(null, catalog), [])
})
