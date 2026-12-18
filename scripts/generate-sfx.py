#!/usr/bin/env python3
"""Synthesize clean procedural Foley SFX and warm ambient underscore bed (no external paid assets required)."""

import json
import math
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "audio" / "sfx"
SFX_DIR.mkdir(parents=True, exist_ok=True)
SR = 44100


def write_wav(path: Path, samples: np.ndarray) -> None:
    clipped = np.clip(samples, -0.95, 0.95)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def make_soft_whoosh() -> np.ndarray:
    t = np.linspace(0, 0.45, int(SR * 0.45), endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, len(t))
    # Simple low-pass moving average for warm air movement
    kernel = np.ones(45) / 45.0
    smooth = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * t / 0.45) ** 2
    return smooth * env * 0.25


def make_ring_chime(split: bool = False) -> np.ndarray:
    dur = 1.2
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freqs = [1046.5, 1567.98, 2093.0] if not split else [783.99, 622.25, 493.88]
    sig = np.zeros_like(t)
    for idx, f in enumerate(freqs):
        env = np.exp(-t * (2.6 + idx * 0.9))
        sig += np.sin(2 * np.pi * f * t) * env * (0.28 / (idx + 1))
    return sig


def make_clock_tick() -> np.ndarray:
    dur = 1.6
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    for beat in np.arange(0.05, dur, 0.22):
        dt = t - beat
        mask = (dt >= 0) & (dt < 0.03)
        sig[mask] += np.sin(2 * np.pi * 1800 * dt[mask]) * np.exp(-dt[mask] * 140) * 0.35
    return sig


def make_stamp_thud() -> np.ndarray:
    dur = 0.5
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 140 * np.exp(-t * 14) + 45
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 18) * 0.55


def make_clinic_beep() -> np.ndarray:
    dur = 0.9
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    for onset in (0.1, 0.55):
        dt = t - onset
        mask = (dt >= 0) & (dt < 0.12)
        env = np.sin(np.pi * dt[mask] / 0.12)
        sig[mask] += np.sin(2 * np.pi * 1240 * dt[mask]) * env * 0.2
    return sig


def make_car_drive() -> np.ndarray:
    dur = 1.8
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur)
    hum = 0.12 * np.sin(2 * np.pi * 88 * t) + 0.06 * np.sin(2 * np.pi * 176 * t)
    return hum * env


def make_warm_chime(finale: bool = False) -> np.ndarray:
    dur = 2.4 if finale else 1.5
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    chord = [261.63, 329.63, 392.0, 523.25, 659.25] if finale else [293.66, 369.99, 440.0, 587.33]
    sig = np.zeros_like(t)
    for i, f in enumerate(chord):
        onset = i * 0.09
        dt = np.maximum(0, t - onset)
        active = t >= onset
        sig[active] += np.sin(2 * np.pi * f * dt[active]) * np.exp(-dt[active] * 1.4) * 0.14
    return sig


def make_ambient_bed(total_sec: float) -> np.ndarray:
    n = int(SR * (total_sec + 1.0))
    t = np.linspace(0, total_sec + 1.0, n, endpoint=False)
    progression = [
        [220.0, 261.63, 329.63],  # Am
        [174.61, 220.0, 261.63],  # F
        [130.81, 196.0, 261.63],  # C
        [196.0, 246.94, 293.66],  # G
    ]
    bar_sec = 4.0
    sig = np.zeros(n, dtype=np.float64)
    for idx in range(math.ceil((total_sec + 1.0) / bar_sec)):
        chord = progression[idx % len(progression)]
        s0 = int(idx * bar_sec * SR)
        s1 = min(n, int((idx + 1) * bar_sec * SR))
        if s1 <= s0:
            break
        lt = np.linspace(0, (s1 - s0) / SR, s1 - s0, endpoint=False)
        env = np.sin(np.pi * lt / max(0.01, (s1 - s0) / SR)) ** 0.5
        bar_sig = sum(np.sin(2 * np.pi * f * lt) for f in chord) / len(chord)
        sig[s0:s1] += bar_sig * env * 0.065
    return sig


def main() -> None:
    write_wav(SFX_DIR / "soft_whoosh.wav", make_soft_whoosh())
    write_wav(SFX_DIR / "wind_chime.wav", make_ring_chime(False) * 0.7)
    write_wav(SFX_DIR / "ring_chime.wav", make_ring_chime(False))
    write_wav(SFX_DIR / "ring_split.wav", make_ring_chime(True))
    write_wav(SFX_DIR / "clock_tick.wav", make_clock_tick())
    write_wav(SFX_DIR / "stamp_thud.wav", make_stamp_thud())
    write_wav(SFX_DIR / "clinic_beep.wav", make_clinic_beep())
    write_wav(SFX_DIR / "car_drive.wav", make_car_drive())
    write_wav(SFX_DIR / "warm_chime.wav", make_warm_chime(False))
    write_wav(SFX_DIR / "finale_chime.wav", make_warm_chime(True))

    timings_path = ROOT / "config" / "timings.json"
    total_sec = 105.0
    if timings_path.exists():
        total_sec = float(json.loads(timings_path.read_text(encoding="utf-8"))["totalDurationSec"])
    write_wav(ROOT / "audio" / "bgm_bed.wav", make_ambient_bed(total_sec))
    print(f"[SFX] Generated Foley cues and {total_sec:.1f}s ambient underscore.")


if __name__ == "__main__":
    main()
