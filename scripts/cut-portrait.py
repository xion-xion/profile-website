"""
CUT THE PORTRAIT OUT OF ITS BACKGROUND.

The portrait in the hero sits on the white page, not in a box of leaves.
This tool cuts the person out of profile.jpg and writes a PNG with a
transparent background into src/assets/images/portrait-cutout.png.

It is not part of the build. The build reads the committed PNG. Run this
tool only when profile.jpg changes.

It needs Python with OpenCV and NumPy:

    brew install python
    python3 -m venv .venv-portrait
    .venv-portrait/bin/pip install opencv-python-headless numpy
    .venv-portrait/bin/python scripts/cut-portrait.py

The cut itself is GrabCut. The person is the foreground, the leaves are
the background. The hair is as dark as the leaves, so the head is seeded
as definite foreground before the first pass, and the leaves that the
seed drags in are removed afterwards by their green cast.
"""
import os
import sys

try:
    import cv2
    import numpy as np
except ImportError:
    sys.exit(
        'OpenCV and NumPy are needed.\n'
        '  brew install python\n'
        '  python3 -m venv .venv-portrait\n'
        '  .venv-portrait/bin/pip install opencv-python-headless numpy\n'
        '  .venv-portrait/bin/python scripts/cut-portrait.py'
    )

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, 'src', 'assets', 'images', 'profile.jpg')
OUT = os.path.join(HERE, 'src', 'assets', 'images', 'portrait-cutout.png')

# The head of the person in the source frame. The hair is dark enough to
# pass for a leaf, so this seed keeps it.
HEAD_CENTRE = (615, 215)
HEAD_RADII = (85, 92)


def cut(source, target):
    img = cv2.imread(source)
    if img is None:
        raise SystemExit(f'cannot read {source}')
    h, w = img.shape[:2]
    b, g, r = [c.astype(np.int16) for c in cv2.split(img)]

    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    mask[int(h * 0.12) :, int(w * 0.24) : int(w * 0.75)] = cv2.GC_PR_FGD
    cv2.ellipse(mask, HEAD_CENTRE, HEAD_RADII, 0, 0, 360, cv2.GC_FGD, -1)
    mask[0 : int(h * 0.05), :] = cv2.GC_BGD
    mask[:, : int(w * 0.03)] = cv2.GC_BGD
    mask[:, int(w * 0.97) :] = cv2.GC_BGD

    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    rect = (int(w * 0.24), int(h * 0.10), int(w * 0.54), int(h * 0.88))
    cv2.grabCut(img, mask, rect, bgd, fgd, 12, cv2.GC_INIT_WITH_MASK)

    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype('uint8')

    # The head seed is definite foreground, so a few leaves inside it
    # survive. The leaves are the only green in the frame, so they go.
    head_box = np.zeros((h, w), bool)
    head_box[110:320, 520:710] = True
    green_ish = (g > r + 15) & (g > b + 15)
    fg[head_box & green_ish] = 0

    kernel = np.ones((5, 5), np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, kernel, iterations=2)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, kernel, iterations=1)

    # Keep only the body, so a stray leaf that survived the seed is dropped.
    count, labels, stats, _ = cv2.connectedComponentsWithStats((fg > 0).astype(np.uint8), 8)
    if count > 1:
        biggest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg[(labels != biggest) & (labels != 0)] = 0

    alpha = cv2.GaussianBlur(fg, (5, 5), 0)
    out = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
    out[:, :, 3] = alpha

    # Trim the empty frame around the body.
    ys, xs = np.where(alpha > 0)
    out = out[int(ys.min()) : int(ys.max()) + 1, int(xs.min()) : int(xs.max()) + 1]

    cv2.imwrite(target, out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(f'wrote {target} {out.shape[1]}x{out.shape[0]}')


if __name__ == '__main__':
    cut(SRC, OUT)
