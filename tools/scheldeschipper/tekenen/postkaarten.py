# Zet de foto's van postkaarten.js om: beeld/kaart-<haven>.webp (mooi) en beeld/licht/kaart-<haven>.png (klassiek, grote beeldpunten).
# python3 postkaarten.py [map met de foto's, standaard /tmp/postkaarten]
import glob,os,sys
from PIL import Image,ImageEnhance
bron=sys.argv[1] if len(sys.argv)>1 else '/tmp/postkaarten'
uit=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../games/scheldeschipper/beeld/')
for p in sorted(glob.glob(bron+'/*.png')):
    naam='kaart-'+os.path.basename(p)[:-4];im=Image.open(p).convert('RGB')
    im.resize((600,400),Image.LANCZOS).save(uit+naam+'.webp',quality=78,method=6)
    k=ImageEnhance.Color(im.resize((120,80),Image.BOX)).enhance(1.35);k=ImageEnhance.Contrast(k).enhance(1.12)
    k.quantize(24,method=Image.MEDIANCUT,dither=Image.NONE).save(uit+'licht/'+naam+'.png',optimize=True)
