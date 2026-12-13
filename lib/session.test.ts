import { test } from 'node:test'
import assert from 'node:assert/strict'
import { signBuyer, verifyBuyer } from './session.ts'

test('a signed cookie gives back the buyer', () => {
  assert.equal(verifyBuyer(signBuyer('alder-finch')), 'alder-finch')
})

test('editing the cookie to another buyer is refused', () => {
  const [, sig] = signBuyer('alder-finch').split('.')
  assert.equal(verifyBuyer(`larkspur-denim.${sig}`), null)
  assert.equal(verifyBuyer('larkspur-denim'), null)
  assert.equal(verifyBuyer(undefined), null)
})
