import shutil, os
from PIL import Image

src_dir = 'docs/screenshots'
corrupted = ['02-home-dashboard.png','03-create.png','04-read-list.png','05-update.png','06-delete-status.png','08-er-diagram.png']
out_dir = 'temp_figures'
os.makedirs(out_dir, exist_ok=True)

correct_sig = b'\x89PNG\r\n\x1a\n'

for name in corrupted:
    src = os.path.join(src_dir, name)
    with open(src,'rb') as f:
        data = bytearray(f.read())
    # fix signature bytes 4-7
    data[4:8] = correct_sig[4:8]
    out = os.path.join(out_dir, name)
    with open(out,'wb') as f:
        f.write(data)
    try:
        im = Image.open(out)
        im.load()
        print('OK  ', name, im.format, im.size, im.mode)
    except Exception as e:
        print('FAIL', name, e)
