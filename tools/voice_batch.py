"""Speaks story lines with the Kokoro voice model and saves one sound file per line.

Usage:  <Kokoro python> tools/voice_batch.py <lines.json> [scene ...]
  lines.json is made by:  node tools/export_lines.js > lines.json
  With no scene names, every scene is spoken. Lines already spoken are skipped.
Output: sound/voice/<scene>_<line number>.ogg  (needs ffmpeg on the path)
Kokoro is installed outside the game folder; see CREDITS.md."""
import json, os, re, subprocess, sys, tempfile, time

import numpy as np
import soundfile as sf
from kokoro import KPipeline

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# one voice for each speaker: (language code, voice name, speed), and for a few a sound effect (an ffmpeg audio filter).
# Voice names with a comma between them are mixed in equal parts by Kokoro (a name given twice counts twice): that makes more
# voices out of the ones installed. YOUNG(x) is the effect for a child: the voice is raised by that much, at the same speed.
YOUNG = lambda up: "asetrate=24000*%s,aresample=24000,atempo=%.6f" % (up, 1 / up)
VOICES = {
    "": ("b", "bm_george", 0.95),          # the storyteller
    "Kai": ("a", "am_fenrir", 1.0),
    "Lyra": ("a", "af_heart", 1.0),
    "Ren": ("a", "am_echo", 0.92),
    "Elder": ("b", "bf_emma", 0.9),
    "Merchant": ("a", "am_eric", 0.92),
    "Vega": ("b", "bm_lewis", 0.9),
    "Eclipse Lord": ("a", "am_onyx", 0.82),
    "Bram": ("b", "bm_daniel", 0.95),
    "Mira": ("a", "af_bella", 1.0),
    "Sato": ("b", "bm_fable", 0.85),
    "Innkeeper": ("b", "bf_isabella", 0.95),
    "Smith": ("a", "am_adam", 0.9),
    "Hale": ("b", "bf_lily", 0.92),
    "Dorn": ("a", "am_santa", 0.9),
    "Ysa": ("a", "af_nova", 1.0),
    "Tam": ("a", "am_michael", 0.85),
    "Brenna": ("a", "af_sarah", 0.95),
    "Hermit": ("b", "bm_fable", 0.88),
    "Spirit": ("a", "af_sky", 0.9),
    "Sentry": ("a", "am_liam", 0.95),
    "Statue": ("a", "am_onyx", 0.8),
    # ---- Book Two. Kai, Lyra, Ren, Vega, the Elder and the storyteller keep the voices above. ----
    "Suri": ("a", "af_bella", 1.08),                       # cheerful girl of sixteen, quick; nobody else has this voice unmixed
    "Marlo": ("b", "bm_daniel,am_santa", 0.9),             # old sea captain, dry humour
    # land 1, the Burning Desert
    "Odel": ("b", "bm_fable", 0.85),                       # old man, slow, kind, tired
    "Nessa": ("a", "af_sarah", 0.95),                      # middle-aged woman, calm, warm
    "Jorun": ("a", "am_liam", 1.0),                        # young man, neat, serious
    "Pim": ("a", "af_bella,af_sky", 1.1, YOUNG(1.12)),     # girl of twelve, bright, fast
    "Sela": ("b", "bf_isabella", 1.02),                    # cheerful woman of about fifty
    "Brakka": ("b", "af_nova,bf_lily", 0.88),              # older woman, low, gruff
    "Ember Lord": ("a", "am_onyx,am_adam", 0.8),      # very deep, slow
    "Caravan Master": ("a", "am_michael", 0.88),           # tired man
    "Waykeeper": ("b", "bf_emma", 0.97),                   # old woman, sharp
    # land 2, the Iron City
    "Iva": ("b", "bf_emma", 1.02),                         # woman of about fifty, brisk, dry humour
    "Marta": ("a", "af_sarah,bf_isabella", 1.0),           # woman of about forty, cheerful, motherly
    "Hesper": ("a", "af_sky", 0.92),                       # woman of about thirty, low, calm
    "Tobin": ("b", "bm_fable", 0.95),                      # old man, thin, precise
    "Nella": ("a", "af_bella,af_nova", 1.1, YOUNG(1.15)),  # girl of twelve, bright, fast
    "Fenwick": ("a", "am_puck", 1.08),                     # young man, friendly, excited
    "Clockwork Regent": ("a", "am_onyx", 0.78, "aecho=0.8:0.5:14:0.4"),   # deep, slow machine: a short metal ring
    "Sergeant": ("a", "am_adam", 0.95),                    # gruff middle-aged man
    "Stranger": ("a", "am_michael,am_eric", 0.95),         # smooth, too friendly
    "Boilerman": ("b", "bm_fable,am_santa", 0.88),         # old, gruff, kindly
    # land 3, the Drowned Jungle
    "Orla": ("b", "bf_isabella,af_sarah", 0.93),           # woman of about fifty, calm, warm, a little tired
    "Kito": ("a", "af_bella,af_bella,am_puck", 1.08, YOUNG(1.12)),   # boy of about eleven, quick, cheerful
    "Tolo": ("b", "bm_daniel", 0.86),                      # man of about forty, deep, slow
    "Nanu": ("b", "bf_lily", 0.86),                        # very old woman, dry, sharp
    "Mosi": ("a", "am_santa", 1.0),                        # big man, loud, jolly
    "Beka": ("a", "af_nova", 1.02),                        # woman of about thirty, brisk
    "Drowned Queen": ("b", "bf_emma", 0.82, "aecho=0.8:0.6:70:0.22"),     # cold, slow, in a flooded hall
    "Ferryman": ("b", "bm_fable", 0.84),                   # old man, gravelly
    "Young healer": ("a", "af_sky", 0.98),                 # young woman, worried
    "Sorter": ("a", "am_liam,af_nova", 0.9, "aecho=0.8:0.5:12:0.4"),      # small flat machine voice
    # land 4, the Canyon Kingdom
    "Imra": ("b", "bf_emma", 0.92),                        # woman of about fifty, low, calm, proud
    "Edrin": ("b", "bm_fable", 0.82),                      # very old man, soft, slow, kind
    "Dalia": ("a", "af_nova", 1.06),                       # young woman, quick, sharp
    "Jorim": ("a", "am_adam,am_santa", 0.98),              # big man, deep, loud, cheerful
    "Pell": ("a", "am_eric,am_santa", 1.05),               # middle-aged man, high, jolly, nervous
    "Quarra": ("b", "af_sky,bf_emma", 0.9),                # woman in her thirties, low, few words
    "Echo": ("a", "am_michael", 0.82, "aecho=0.8:0.6:60:0.25"),           # slow, flat, hollow stone voice
    "Hollow King": ("a", "am_onyx", 0.76, "aecho=0.8:0.7:90:0.3"),        # very deep, booming, ringing
    "Stone Reader": ("b", "bf_lily", 0.98),                # old woman, dry, brisk
    # the hero stories (js/b2/stories2.js). YOUNG below 1 lowers a voice, for an old speaker.
    "Amara": ("b", "bf_isabella,af_sky", 0.86, YOUNG(0.94)),               # Suri's grandmother, about seventy, calm, warm
    "Hesta": ("b", "bf_lily,bf_emma", 0.86, YOUNG(0.94)),                  # old orchard woman, dry, slow
    "Sprig": ("a", "af_sky,af_nova", 1.0, YOUNG(1.22) + ",aecho=0.8:0.5:12:0.3"),   # small stone helper: a child's pitch, a short stone ring
}
pipes = {}
# how to say a line that the voice model reads badly when it is given the text as written: whole lines first, then parts of lines
SAY_LINE = {"6": "The number six.", "Au": "A, U.", "Ag": "A, G.", "Copper": "It is copper.", "Silver": "Silver.", "The liver": "The liver.", "162 Sol": "One hundred and sixty-two soul.", "180 Sol": "One hundred and eighty soul.",
            "0 degrees Celsius": "Zero degrees Celsius.",
            # Book Two, the question bank: a password of digits is said digit by digit, and a web address as a person would read it out
            "12345678": "One, two, three, four, five, six, seven, eight.", "Chalk": "It is chalk.",
            "https://post.brasswick.example/parcels": "Post dot brasswick dot example, slash parcels.",
            "https://brasswick.example.parcel-check.net/post": "Brasswick dot example dot parcel check dot net, slash post.",
            "https://post.brasswlck.example/parcels": "Post dot brass W, L, C, K, dot example, slash parcels.",
            "https://post-brasswick.example-login.net/parcels": "Post dash brasswick dot example dash login dot net, slash parcels."}
SAY_PART = [(r"\bAu\b", "A U"), (r"\bAg\b", "A G"), ("name-and-password", "name and password"), ("screen-lock", "screen lock"), ("Attackers try", "Attackers will try"),
            # Book Two: names the voice read as "Dunny-haven" and "High-mess", and "mended", which it read as "men-died"
            ("Dunehaven", "Dune-haven"), ("Highmesa", "High Mesa"), (r"\b([Mm])ended\b", "[\\1ended](/m\u02c8\u025bnd\u026ad/)"),
            # an answer that is only a sum of money (it gets a full stop, or its last word is swallowed), and a last word that was cut short
            (r"^(\d+) Sol$", r"\1 soul."),
            # Sol, the money, is said like the English word "soul": it is spelled so for the voice, never on the screen
            (r"\bSol\b", "soul"), (r"photo$", "photo."),
            # the hunt board: two monster names that were run together ("Glassdale", "Mudjor")
            ("Glasstail", "Glass Tail"), ("Mudjaw", "Mud-jaw"),
            # the hero stories: the storyteller read "Wayfinder" as "Wayfunder", and an answer of two words lost its last sound ("Bigger bucket"), so two more words are said before it
            ("Wayfinder", "Way-finder"), (r"^Bigger buckets$", "They need bigger buckets.")]
if os.environ.get("SAY_FILE"):                                        # trial pronunciations: {"text as written": "text to say"}
    SAY_LINE.update(json.load(open(os.environ["SAY_FILE"], encoding="utf-8")))


def spoken(text):
    if text in SAY_LINE:
        return SAY_LINE[text]
    for pattern, say in SAY_PART:
        text = re.sub(pattern, say, text)
    return text


def speak(who, text, out):
    if who not in VOICES:
        raise SystemExit("no voice is set for the speaker %r: add it to VOICES" % who)
    lang, voice, speed = VOICES[who][:3]
    effect = ["-af", VOICES[who][3]] if len(VOICES[who]) > 3 else []
    if lang not in pipes:                                         # the processor: Kokoro is small, and the graphics chip is left to the painting
        pipes[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M", device="cpu")
    parts = [np.asarray(audio) for _, _, audio in pipes[lang](spoken(text), voice=voice, speed=speed)]
    wav = os.path.join(tempfile.gettempdir(), "eclipse_voice_%d.wav" % os.getpid())   # its own file, so two runs can work side by side
    sf.write(wav, np.concatenate(parts), 24000)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav] + effect + ["-c:a", "libvorbis", "-q:a", "4", out], check=True)
    os.remove(wav)


def main():
    scenes = json.load(open(sys.argv[1], encoding="utf-8"))
    for name in sys.argv[2:] or list(scenes):
        for i, line in enumerate(scenes[name]):
            if not line or not line.get("t"):                     # a number with no line (Book Two keeps numbers that have no voice)
                continue
            out = os.path.join(GAME, "sound", "voice", "%s_%d.ogg" % (name, i))
            if os.path.exists(out):
                continue
            t0 = time.time()
            speak(line["w"], line["t"], out)
            print("SAVED %s %.1f s" % (out, time.time() - t0), flush=True)


main()
