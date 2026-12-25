"""Makes every living clip listed in a jobs file, loading the video model once.

Usage:  <LTX python> tools/clip_batch.py tools/jobs-clips.json
Each job: { "name", "bg", "cut" (optional), "share", "x", "glow" (optional "r,g,b"), "prompt" }
  The cut-out character is placed on the background (see tools/compose_shot.py for share, x and glow),
  LTX-Video brings that picture to life, and the result is saved forwards-then-backwards so it loops:
  video/<name>.webm   (needs ffmpeg on the path). Clips already made are skipped.
  Optional in a job: "seed" (a whole number: another seed gives another take), "foot" (how far the feet stand above the
  bottom edge, as a share of the height; 0.03 if left out). CLIP_OUT=<folder> saves the clips there instead of video/."""
import json, os, subprocess, sys, tempfile, time

import cv2
import numpy as np
import openvino as ov
import openvino_genai as ov_genai
from PIL import Image, ImageDraw, ImageFilter

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FRAMES, STEPS = 704, 416, 49, 25
MODEL = os.environ.get("LTX_MODEL") or os.path.join(os.path.expanduser("~"), ".cache", "openvino-models", "LTX_Video_i2v_ov")
STILL = " The camera does not move. Painted anime fantasy style."
OUT = os.environ.get("CLIP_OUT") or os.path.join(GAME, "video")


def compose(job):
    bg = Image.open(os.path.join(GAME, job["bg"])).convert("RGB")
    s = max(W / bg.width, H / bg.height)
    bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
    left, top = (bg.width - W) // 2, bg.height - H
    frame = bg.crop((left, top, left + W, top + H)).convert("RGBA")
    if job.get("cut"):
        cut = Image.open(os.path.join(GAME, job["cut"])).convert("RGBA")
        h = round(H * job.get("share", 0.86))
        cut = cut.resize((round(cut.width * h / cut.height), h), Image.LANCZOS)
        x, y = round(W * job.get("x", 0.5) - cut.width / 2), H - h - round(H * job.get("foot", 0.03))
        if job.get("glow"):
            light = Image.new("RGBA", frame.size, (0, 0, 0, 0))
            ImageDraw.Draw(light).ellipse((x - 30, y - 20, x + cut.width + 30, y + h + 10), fill=tuple(int(v) for v in job["glow"].split(",")) + (150,))
            frame = Image.alpha_composite(frame, light.filter(ImageFilter.GaussianBlur(38)))
        frame.alpha_composite(cut, (x, y))
    return np.asarray(frame.convert("RGB"))


def main():
    jobs = [j for j in json.load(open(sys.argv[1], encoding="utf-8")) if not os.path.exists(os.path.join(OUT, j["name"] + ".webm"))]
    if not jobs:
        print("NOTHING TO DO"); return
    t0 = time.time()
    pipe = ov_genai.Image2VideoPipeline(MODEL, os.environ.get("DEVICE", "GPU"))
    print("LOADED in %.0f s" % (time.time() - t0), flush=True)
    os.makedirs(OUT, exist_ok=True)
    for job in jobs:
        t1 = time.time()
        first = compose(job)
        take = {"generator": ov_genai.CppStdGenerator(int(job["seed"]))} if "seed" in job else {}
        video = pipe.generate(ov.Tensor(first[None].astype(np.uint8)), job["prompt"] + STILL, width=W, height=H, num_frames=FRAMES,
                              num_inference_steps=STEPS, guidance_scale=3.0, frame_rate=24, **take).video
        data = np.asarray(video.data)[0]
        tmp = os.path.join(tempfile.gettempdir(), "eclipse_clip.mp4")
        writer = cv2.VideoWriter(tmp, cv2.VideoWriter_fourcc(*"mp4v"), 24, (data.shape[2], data.shape[1]))
        for f in data:
            writer.write(cv2.cvtColor(f, cv2.COLOR_RGB2BGR))
        writer.release()
        out = os.path.join(OUT, job["name"] + ".webm")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-filter_complex",
                        "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,format=yuv420p[v]", "-map", "[v]",
                        "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-an", out], check=True)
        review = os.path.join(GAME, "review")
        if os.path.isdir(review) and not os.environ.get("CLIP_OUT"):                                 # a still of the last frame, to check faces without a player
            cv2.imwrite(os.path.join(review, "last_" + job["name"] + ".png"), cv2.cvtColor(data[-1], cv2.COLOR_RGB2BGR))
        print("SAVED %s %.0f s" % (out, time.time() - t1), flush=True)
    print("DONE", flush=True)


main()
