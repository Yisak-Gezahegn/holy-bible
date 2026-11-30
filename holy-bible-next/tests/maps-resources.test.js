'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('offline map catalog contains no invented locations or journeys', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  assert.equal(catalog.status, 'offline-images-only')
  assert.deepEqual(catalog.maps, [])
  assert.deepEqual(catalog.locations, [])
  assert.deepEqual(catalog.journeys, [])
  assert.equal(catalog.imageGallery.length, 10)
})

test('offline gallery files exist and are marked unverified for location use', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  for (const image of catalog.imageGallery) {
    assert.equal(image.verificationStatus, 'supplied-image-not-location-map')
    assert.ok(fs.existsSync(path.join(__dirname, '..', image.file)))
  }
})
