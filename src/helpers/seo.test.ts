import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clip, langOf, toLang } from './seo.ts'

test('langOf reads the language from the address', () => {
  assert.equal(langOf('/en'), 'en')
  assert.equal(langOf('/en/about'), 'en')
  assert.equal(langOf('/english'), 'vi')
  assert.equal(langOf('/'), 'vi')
})

test('toLang maps a page to the other language', () => {
  assert.equal(toLang('/', 'en'), '/en')
  assert.equal(toLang('/about', 'en'), '/en/about')
  assert.equal(toLang('/about/', 'vi'), '/about')
  assert.equal(toLang('/', 'vi'), '/')
  assert.equal(toLang('/en/about', 'vi'), '/about')
  assert.equal(toLang('/en/', 'vi'), '/')
})

test('clip keeps short text and cuts long text at a word boundary', () => {
  const short = 'x'.repeat(100)
  assert.equal(clip(short), short)

  const words = 'Mỗi chuyến đi nhóm ai cũng ứng tiền trước, không ai muốn ngồi tính toán lúc cuối, '.repeat(3).trim()
  const long = words.slice(0, 237)
  assert.equal(long.length, 237)
  const out = clip(long)
  assert.ok(out.length <= 160, `length ${out.length}`)
  assert.ok(out.endsWith('…'))
  const kept = out.slice(0, -1)
  assert.ok(long.startsWith(kept))
  assert.ok(/[\s,.]/.test(long[kept.length]), 'stops at the end of a word')
})

test('clip keeps whole sentences when they fit', () => {
  const first = 'Ứng dụng chia chi phí nhóm: ghi ai đã trả gì và gợi ý cách thanh toán với ít lượt chuyển khoản nhất.'
  const text = `${first} Không cần tài khoản, chia sẻ nhóm bằng link và xem số dư từng người theo thời gian thực.`
  assert.ok(text.length > 160)
  assert.equal(clip(text), first)
})
