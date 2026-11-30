import json, os

with open(r'd:\Gihon\Holy bible resource\final out put\amharic_dictionary\amharic_dictionary_index.json', encoding='utf-8') as f:
    d = json.load(f)

print('Valid JSON: YES')
print('Title:', d['meta']['title'])
print('Total pages:', d['meta']['totalPages'])
print('Letter sections:', len(d['letterSections']))
print('Pages in index:', len(d['pages']))
print('TOC words:', len(d['tocWords']))

img_dir = r'd:\Gihon\Holy bible resource\final out put\amharic_dictionary\pages'
imgs = sorted([f for f in os.listdir(img_dir) if f.endswith('.jpg')])
print('Image files on disk:', len(imgs))
print('First:', imgs[0], '  Last:', imgs[-1])

print('\nSample page entries:')
for idx in [11, 26, 89, 118, 271, 285]:
    p = d['pages'][idx]
    letter = p.get('letter', '-')
    mapTitle = p.get('mapTitle', '')
    print('  Page %d: type=%-9s letter=%-6s img=%s %s' % (
        p['page'], p['type'], letter, p['img'], mapTitle))

print('\nLetter sections:')
for letter, info in sorted(d['letterSections'].items(), key=lambda x: x[1]['startPage']):
    print('  %-8s pages %d-%d' % (letter, info['startPage'], info['endPage']))
