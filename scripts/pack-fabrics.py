"""Offline only. Rebuild from public/art with ImageMagick 7 and etcpak 0.9.15.
Each .bin stores a KTX 1.1 RGB8 sRGB ETC2 texture for one garment, including
all ten mip levels. Tiled sheets have a 3px inset and Gala splits at 47%.
"""
from pathlib import Path
from struct import pack
from subprocess import check_output
from etcpak import compress_etc2_rgb

art = Path(__file__).resolve().parents[1] / 'public' / 'art'
out = art / 'fabric'
out.mkdir(exist_ok=True)
for name in ('island-silk', 'gala', 'legends', 'wisteria'):
    source = str(art / (name + '.webp'))
    width, height = map(int, check_output(['magick', 'identify', '-format', '%w %h', source]).split())
    split = round(height * (.47 if name == 'gala' else .5))
    for tile in range(1 if name == 'wisteria' else 4):
        crop, key = [], name
        if name != 'wisteria':
            key += '-' + str(tile)
            x, y = tile % 2 * (width // 2), 0 if tile < 2 else split
            w, h = width // 2, split if tile < 2 else height - split
            crop = ['-crop', f'{w-6}x{h-6}+{x+3}+{y+3}', '+repage']
        # Same orientation as an uploaded CanvasTexture with flipY enabled.
        src = check_output(['magick', source, *crop, '-flip', '-resize', '512x512!',
                            '-depth', '8', 'rgba:-'])
        with (out / (key + '.bin')).open('wb') as f:
            f.write(b'\xabKTX 11\xbb\r\n\x1a\n')
            f.write(pack('<13I', 0x04030201, 0, 1, 0, 0x9275, 0x1907, 512, 512, 0, 0, 1, 10, 0))
            for i in range(10):
                n = 512 >> i
                block = max(n, 4)
                rgba = src if not i else check_output([
                    'magick', '-size', '512x512', '-depth', '8', 'rgba:-', '-colorspace', 'RGB',
                    '-resize', f'{n}x{n}!', '-colorspace', 'sRGB', '-sample', f'{block}x{block}!',
                    '-depth', '8', 'rgba:-'], input=src)
                data = compress_etc2_rgb(rgba, block, block)
                assert len(data) == block * block // 2
                f.write(pack('<I', len(data)))
                f.write(data)
