"""Remakes src/fonts/Geist-Latin-400-600.woff2 from the geist package's variable font.

The site only uses weights 400 to 600 and Latin text, so the font is cut down to those: about
23 KB instead of 68 KB. Run it again (pip install fonttools brotli; python scripts/subset-font.py)
after updating the geist package, or with a wider WEIGHTS or RANGES if the site needs them.
"""

import io
import os

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SOURCE = "node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2"
OUT = "src/fonts/Geist-Latin-400-600.woff2"
WEIGHTS = (400, 600)
# Google Fonts' "latin" range, plus arrows
RANGES = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,"
    "U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD"
)

font = instancer.instantiateVariableFont(TTFont(SOURCE, lazy=False), {"wght": WEIGHTS})
# fontTools can't subset a font it has just instanced in memory, so it is saved and reopened first.
buf = io.BytesIO()
font.flavor = None
font.save(buf)
buf.seek(0)
font = TTFont(buf, lazy=False)

options = subset.Options()
options.layout_features = ["*"]  # keep every OpenType feature (ss01, tnum and the rest)
options.name_IDs = ["*"]
options.notdef_outline = True
options.drop_tables += ["DSIG", "meta"]
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=subset.parse_unicodes(RANGES))
subsetter.subset(font)

font.flavor = "woff2"
font.save(OUT)
print(f"{OUT}: {os.path.getsize(OUT) / 1024:.1f} KB (from {os.path.getsize(SOURCE) / 1024:.1f} KB)")
