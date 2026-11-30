import json

# Verify JFB JSON
with open(r'd:\Gihon\Holy bible resource\final out put\jfb_commentary.json', encoding='utf-8') as f:
    jfb = json.load(f)

print('=== JFB Commentary ===')
print('Valid JSON: YES')
print('Meta:', list(jfb['meta'].keys()))
print('Total entries:', len(jfb['entries']))
sample_key = list(jfb['entries'].keys())[0]
print('Sample key format:', sample_key)
e = jfb['entries']['43:3:16']
print('John 3:16 (%d chars): %s...' % (len(e['text']), e['text'][:120]))

# Verify Amharic JSON
with open(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary\amharic_commentary_index.json', encoding='utf-8') as f:
    amh = json.load(f)

print()
print('=== Amharic Commentary Index ===')
print('Valid JSON: YES')
print('Meta keys:', list(amh['meta'].keys()))
print('Total entries:', len(amh['entries']))
print('Book starts count:', len(amh['bookPageStarts']))
sample_key = list(amh['entries'].keys())[0]
print('Sample key format:', sample_key)

e2 = amh['entries'].get('1:1:1')
if e2:
    print('Genesis 1:1 -> page %d, img: %s' % (e2['page'], e2['img']))

e3 = amh['entries'].get('40:5:1')
if e3:
    print('Matthew 5:1 -> page %d, img: %s' % (e3['page'], e3['img']))
else:
    print('Matthew 5:1 -> NOT FOUND')

e4 = amh['entries'].get('40:1:1')
if e4:
    print('Matthew 1:1 -> page %d, img: %s' % (e4['page'], e4['img']))

print()
print('bookPageStarts (first 5):')
for b in amh['bookPageStarts'][:5]:
    print(' ', b)
print('bookPageStarts (last 5):')
for b in amh['bookPageStarts'][-5:]:
    print(' ', b)
