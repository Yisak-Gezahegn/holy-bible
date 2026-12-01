'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('offline map catalog has locations and imageGallery sections', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  assert.equal(catalog.catalogVersion, 2)
  assert.ok(Array.isArray(catalog.locations), 'locations array required')
  assert.ok(catalog.locations.length > 0, 'at least one location required')
  assert.equal(catalog.imageGallery.length, 10)
})

test('every location has required fields and bible references', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  for (const loc of catalog.locations) {
    assert.ok(loc.id,          `${loc.name}: missing id`)
    assert.ok(loc.name,        `${loc.id}: missing name`)
    assert.ok(loc.region,      `${loc.id}: missing region`)
    assert.ok(loc.testament,   `${loc.id}: missing testament`)
    assert.ok(Array.isArray(loc.bibleRefs) && loc.bibleRefs.length > 0,
      `${loc.id}: missing bibleRefs`)
    assert.ok(Array.isArray(loc.images),  `${loc.id}: missing images array`)
    assert.ok(Array.isArray(loc.maps),    `${loc.id}: missing maps array`)
    assert.ok(typeof loc.description === 'string' && loc.description.length > 0,
      `${loc.id}: missing description`)
  }
})

test('offline gallery files exist on disk', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  for (const image of catalog.imageGallery) {
    assert.equal(image.verificationStatus, 'supplied-image')
    assert.ok(fs.existsSync(path.join(__dirname, '..', image.file)),
      `Gallery image not found: ${image.file}`)
  }
})

test('no invented coordinates or fabricated map descriptions', () => {
  const catalog = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'data', 'offline_maps_catalog.json'),
    'utf8'
  ))
  // No location should have lat/lng coordinates (those would need verification)
  for (const loc of catalog.locations) {
    assert.ok(loc.lat === undefined, `${loc.id}: coordinates must not be invented`)
    assert.ok(loc.lng === undefined, `${loc.id}: coordinates must not be invented`)
  }
})
