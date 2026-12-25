#!/usr/bin/env python3
"""Generate the Princess Genesis narrator voice pack with Gemini text-to-speech.

Reads assets/audio/voice/lines.json (built by tools/build_voice_lines.js), calls the Gemini API
for every line that doesn't have a clip yet, converts each to a small MP3 with ffmpeg, and
updates assets/audio/voice/index.json so the app starts using the clips at once.
Resumable: run it again and it only makes what's missing. Uses only the Python standard library.

  GEMINI_API_KEY=...  python3 tools/gemini_voice.py --mode samples        # audition 6 voices
  GEMINI_API_KEY=...  python3 tools/gemini_voice.py --mode full --voice Leda
"""
import argparse, threading, base64, json, os, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(ROOT, 'assets', 'audio', 'voice')
DEFAULT_STYLE = ("Read this aloud as a bright, bubbly, sweet storybook princess talking to a three-year-old: "
                 "warm, playful and smiling, gentle and clear, a little slow, with lots of happy expression")
MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts']
SAMPLE_VOICES = ['Leda', 'Zephyr', 'Puck', 'Aoede', 'Autonoe', 'Laomedeia']
SAMPLE_TEXTS = ["Hi! I'm Princess Genesis! Welcome to my magic castle! Tap a sparkly picture to play with me!",
                "B says buh! B is for butterfly and bear!",
                "Hooray! You did it, Princess Genesis!"]


class Empty(Exception):
    """Gemini answered without audio (it happens now and then): retry, then skip the line."""


def tts_ai(key, model, voice, style, text):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
    body = {"contents": [{"parts": [{"text": f"{style}:\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    for cand in data.get('candidates') or []:
        for part in (cand.get('content') or {}).get('parts') or []:
            if 'inlineData' in part:
                return base64.b64decode(part['inlineData']['data']), part['inlineData'].get('mimeType', '')
    reason = ((data.get('candidates') or [{}])[0]).get('finishReason') or data.get('promptFeedback') or 'no audio'
    raise Empty(str(reason))


CLOUD = os.environ.get('GOOGLE_TTS_KEY')   # Google Cloud Text-to-Speech key: same Gemini voices, no daily cap (paid)
CLOUD_MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-tts', 'gemini-2.5-pro-tts']


def tts_cloud(key, model, voice, style, text):
    body = {"input": {"prompt": style, "text": text},
            "voice": {"languageCode": "en-US", "name": voice, "modelName": model},
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000}}
    req = urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    if not data.get('audioContent'): raise Empty('no audio')
    return base64.b64decode(data['audioContent']), 'audio/wav'


def tts(key, model, voice, style, text):
    return (tts_cloud if CLOUD else tts_ai)(key, model, voice, style, text)


def to_mp3(pcm, mime, out, pitch):
    rate = 24000
    if 'rate=' in mime:
        try: rate = int(mime.split('rate=')[1].split(';')[0])
        except ValueError: pass
    fmt = ['-f', 's16le', '-ar', str(rate), '-ac', '1'] if 'wav' not in mime else []
    trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    # optional brighter, younger tone: raise pitch without changing speed
    shift = f'asetrate={int(rate * pitch)},aresample={rate},atempo={1 / pitch:.4f},' if abs(pitch - 1) > 0.001 else ''
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *fmt, '-i', 'pipe:0', '-af', shift + trim, '-ac', '1', '-b:a', '48k', out],
                   input=pcm, check=True)


def call(key, models, voice, style, text):
    """Try models in order until one works; back off on rate limits."""
    last = None; empties = 0
    for attempt in range(6):
        for m in list(models):
            try:
                return tts(key, m, voice, style, text), m
            except Empty as e:
                empties += 1; last = f'empty response ({e})'
                if empties >= 3: raise
                time.sleep(3); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors='ignore')[:300]
                if e.code == 404 or (e.code == 400 and 'model' in msg.lower()):
                    models.remove(m); last = f'{m}: {e.code} {msg}'; continue
                if e.code == 429 or e.code >= 500:
                    # each model has its own quota: try the next model before waiting
                    last = f'{e.code} {msg}'; print(f'  {m}: {e.code}, trying next model / waiting... {msg[:120]}', flush=True); continue
                raise RuntimeError(f'{e.code} {msg}')
        if not models: raise RuntimeError('no TTS model available. Last error: ' + str(last))
        time.sleep(min(90, 10 * (attempt + 1)))
    raise RuntimeError('rate limited: ' + str(last))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mode', choices=['samples', 'full'], default='samples')
    ap.add_argument('--voice', default='Leda')
    ap.add_argument('--style', default=DEFAULT_STYLE)
    ap.add_argument('--pitch', type=float, default=1.06)
    ap.add_argument('--model', default='auto')
    ap.add_argument('--group', default='all', help='only lines in this group, e.g. Stories')
    ap.add_argument('--workers', type=int, default=1, help='requests at once (use 8-12 with GOOGLE_TTS_KEY)')
    ap.add_argument('--limit', type=int, default=0, help='stop after this many new clips (0 = no limit)')
    ap.add_argument('--max-minutes', type=float, default=0, help='stop cleanly (and save) after this many minutes')
    ap.add_argument('--delay', type=float, default=4.5, help='seconds between requests (free tier is ~10-15 per minute)')
    ap.add_argument('--force', action='store_true', help='remake clips that already exist (e.g. after changing voice)')
    a = ap.parse_args()
    key = CLOUD or os.environ.get('GEMINI_API_KEY')
    if not key: sys.exit('Set the GEMINI_API_KEY environment variable (a GitHub secret in the workflow).')
    models = (CLOUD_MODELS[:] if CLOUD else MODELS[:]) if a.model == 'auto' else [a.model]
    style = a.style.strip() or DEFAULT_STYLE

    if a.mode == 'samples':
        d = os.path.join(VOICE_DIR, 'samples'); os.makedirs(d, exist_ok=True); made = []
        for v in SAMPLE_VOICES:
            for i, t in enumerate(SAMPLE_TEXTS):
                try:
                    (pcm, mime), m = call(key, models, v, style, t)
                except Empty as e:
                    print('skipped sample', v, i + 1, '-', e, flush=True); continue
                f = f'{v}_{i + 1}.mp3'; to_mp3(pcm, mime, os.path.join(d, f), a.pitch); made.append({'voice': v, 'file': f, 'text': t})
                json.dump({'style': style, 'pitch': a.pitch, 'samples': made}, open(os.path.join(d, 'index.json'), 'w'), indent=1)
                print('sample', v, i + 1, 'via', m, flush=True); time.sleep(a.delay)
        json.dump({'style': style, 'pitch': a.pitch, 'samples': made}, open(os.path.join(d, 'index.json'), 'w'), indent=1)
        return

    lines = json.load(open(os.path.join(VOICE_DIR, 'lines.json')))['lines']
    idx_path = os.path.join(VOICE_DIR, 'index.json')
    idx = json.load(open(idx_path)) if os.path.exists(idx_path) else {'keys': []}
    if a.force or idx.get('voice') not in (None, a.voice): idx['keys'] = []
    have = set(idx['keys'])
    todo = [l for l in lines if (a.group == 'all' or l['g'] == a.group) and l['k'] not in have]
    # most-heard lines first: home screen + button tour, then stories, then the games
    ORDER = ['Home & rewards', 'Learn more', 'Stories', 'Letters', 'Counting & sorting', 'Studio & coloring', 'Songs']
    todo.sort(key=lambda l: ORDER.index(l['g']) if l['g'] in ORDER else len(ORDER))
    print(f'{len(todo)} lines to make ({len(have)} already done) with voice {a.voice}', flush=True)
    made = 0; t_start = time.time(); stop = threading.Event(); lock = threading.Lock()
    if a.limit: todo = todo[:a.limit]

    def work(l):
        if stop.is_set() or (a.max_minutes and time.time() - t_start > a.max_minutes * 60): return l, None, None
        try:
            (pcm, mime), m = call(key, models, a.voice, style, l['t'])
            to_mp3(pcm, mime, os.path.join(VOICE_DIR, l['k'] + '.mp3'), a.pitch)
            if a.workers == 1: time.sleep(a.delay)
            return l, m, None
        except Empty as e:
            return l, None, e
        except RuntimeError as e:
            stop.set(); return l, None, e

    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max(1, a.workers)) as ex:
        for l, m, err in ex.map(work, todo):
            if err: print('skipped (will retry next run):' if isinstance(err, Empty) else 'stopping:', l['t'][:60], '-', err, flush=True); continue
            if not m: continue
            have.add(l['k']); made += 1
            if made <= 5 or made % 25 == 0: print(f'made {made} via {m} ({time.time() - t_start:.0f}s)', flush=True)
            if made % 50 == 0:
                json.dump({'voice': a.voice, 'style': style, 'pitch': a.pitch, 'keys': sorted(have)}, open(idx_path, 'w'))
    json.dump({'voice': a.voice, 'style': style, 'pitch': a.pitch, 'keys': sorted(have)}, open(idx_path, 'w'))
    print(f'done: {made} new clips, {len(have)} of {len(lines)} lines now have a voice', flush=True)


if __name__ == '__main__':
    main()
