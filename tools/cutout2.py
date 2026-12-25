"""Removes the white background of a painted picture, for the pictures that tools/cutout.py cuts badly
(a highlight eaten out of the figure, or white steam, dust or a floor shadow left around it).
   cutout2.py <in.png> <out.png> [--thr 232] [--sat 255] [--holes 120] [--keep x,y;x,y] [--drop x,y;x,y] [--island 0]
   --thr    how light a pixel must be to count as background (cutout.py uses 232; lower takes pale steam and dust too)
   --sat    only pixels with less colour than this count as background (max - min of the three channels; 255 = any)
   --holes  enclosed pure white gaps larger than this many pixels are removed (between an arm and the body);
            0 keeps them all (use when a white glove or a highlight was eaten)
   --keep   points (fractions of the SOURCE picture, x,y) inside a patch that was removed and must stay
   --drop   points (fractions of the SOURCE picture, x,y) inside a pale patch that was kept and must go
   --island loose pieces smaller than this many pixels are removed (puffs of steam, specks of dust); 0 keeps them
The edge is treated as in cutout.py (one pixel eroded, softened), and the result is cropped to the figure."""
import sys
import cv2
import numpy as np

args = sys.argv[1:]
src, dst = args[0], args[1]
opt = {"--thr": "232", "--sat": "255", "--holes": "120", "--keep": "", "--drop": "", "--island": "0"}
for i in range(2, len(args) - 1, 2):
    opt[args[i]] = args[i + 1]
thr, sat, holes = int(opt["--thr"]), int(opt["--sat"]), int(opt["--holes"])
points = lambda s: [tuple(float(v) for v in p.split(",")) for p in s.split(";") if p]

img = cv2.imread(src, cv2.IMREAD_COLOR)
h, w = img.shape[:2]
lo, hi = img.min(axis=2).astype(int), img.max(axis=2).astype(int)
pale = ((lo > thr) & (hi - lo < sat)).astype(np.uint8)
n, labels = cv2.connectedComponents(pale, connectivity=4)
border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
bg = np.isin(labels, border[border != 0])
if holes > 0:
    pure = (lo > 246).astype(np.uint8)
    n2, lab2, stats, _ = cv2.connectedComponentsWithStats(pure, connectivity=4)
    for i in range(1, n2):
        if stats[i, cv2.CC_STAT_AREA] > holes:
            bg |= lab2 == i
for fx, fy in points(opt["--drop"]):                                   # a pale patch that must go: the pale region under this point
    x, y = int(fx * w), int(fy * h)
    loose = ((lo > thr - 40) & (hi - lo < max(sat, 40))).astype(np.uint8)
    n3, lab3 = cv2.connectedComponents(loose, connectivity=4)
    if lab3[y, x]:
        bg |= lab3 == lab3[y, x]
    else:
        print("DROP: nothing pale at", fx, fy)
for fx, fy in points(opt["--keep"]):                                   # a removed patch that must stay: the removed region under this point
    x, y = int(fx * w), int(fy * h)
    n4, lab4 = cv2.connectedComponents(bg.astype(np.uint8), connectivity=4)
    if lab4[y, x]:
        bg &= lab4 != lab4[y, x]
    else:
        print("KEEP: nothing was removed at", fx, fy)
if int(opt["--island"]) > 0:                                            # loose pieces that are not part of the figure
    n5, lab5, st5, _ = cv2.connectedComponentsWithStats((~bg).astype(np.uint8), connectivity=8)
    for i in range(1, n5):
        if st5[i, cv2.CC_STAT_AREA] < int(opt["--island"]):
            bg |= lab5 == i
alpha = np.where(bg, 0, 255).astype(np.uint8)
alpha = cv2.erode(alpha, np.ones((3, 3), np.uint8), iterations=1)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
ys, xs = np.where(alpha > 0)
out = np.dstack([img, alpha])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
cv2.imwrite(dst, out)
print("SAVED", dst, out.shape, "crop x", xs.min(), "y", ys.min())
