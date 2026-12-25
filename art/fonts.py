"""Cuts the two fonts down to the letters a Philippine hotel page needs. Usage: python3 art/fonts.py
Both fonts are under the SIL Open Font License with no reserved names, so a smaller copy is allowed."""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
import os
M = 'node_modules/'
TEXT = [*range(0x20, 0x7F), 0xA0, 0xB7, 0xD7, *map(ord, 'ÁÉÍÓÚÑÜáéíóúñü‘’“”–—…')]
def cut(src, out, chars, wght=None):
    f = TTFont(src)
    if wght: f = instancer.instantiateVariableFont(f, {'wght': wght})
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'ccmp', 'locl']; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]
    s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f); f.flavor = 'woff2'; f.save(out); print(out, os.path.getsize(out))
A = M + '@fontsource-variable/anek-latin/files/anek-latin-'
cut(A + 'latin-wght-normal.woff2', 'public/fonts/anek.woff2', TEXT, (500, 700))
cut(A + 'latin-ext-wght-normal.woff2', 'public/fonts/anek-peso.woff2', [0x20B1], (500, 700))
cut(M + '@fontsource/sansita/files/sansita-latin-800-normal.woff2', 'public/fonts/sansita.woff2', TEXT)
