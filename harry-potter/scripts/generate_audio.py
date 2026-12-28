#!/usr/bin/env python3
"""
Synthesizes three seamless orchestral MP3 background loops for The Hogwarts Codex
using midiutil + FluidSynth (FluidR3_GM.sf2) + ffmpeg concert-hall reverb & loudnorm.

Outputs (relative to --out-dir, default ./out):
  - hedwigs-theme.mp3        (~90s, E minor celesta/strings/horn orchestral loop)
  - hogwarts-great-hall.mp3  (~76s, D minor / F major nocturnal castle waltz)
  - diagon-mischief.mp3      (~72s, A minor sneaky pizzicato & bassoon march)
"""

import argparse
import os
import shutil
import subprocess
from pathlib import Path
from midiutil import MIDIFile

SOUNDFONT_CANDIDATES = [
    "/usr/share/sounds/sf2/FluidR3_GM.sf2",
    "/usr/share/soundfonts/FluidR3_GM.sf2",
    "/usr/share/sounds/sf2/default-GM.sf2",
]

NOTE_MAP = {
    "C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3,
    "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
    "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11,
}


def n(name: str) -> int:
    """Convert scientific pitch like 'E5', 'F#5', 'Bb4' to MIDI note number."""
    if len(name) >= 2 and name[1] in "#b":
        pitch, octave = name[:2], int(name[2:])
    else:
        pitch, octave = name[:1], int(name[1:])
    return (octave + 1) * 12 + NOTE_MAP[pitch]


def find_soundfont() -> str:
    for p in SOUNDFONT_CANDIDATES:
        if os.path.exists(p):
            return p
    raise FileNotFoundError("Could not find FluidR3_GM.sf2 soundfont.")


def render_midi_to_mp3(midi: MIDIFile, base_name: str, out_dir: Path, sf2: str, fade_in: float = 0.8, fade_out: float = 2.6, reverb_echo: str = "aecho=0.8:0.86:55|110:0.22|0.14"):
    mid_path = out_dir / f"{base_name}.mid"
    wav_raw = out_dir / f"{base_name}_raw.wav"
    mp3_path = out_dir / f"{base_name}.mp3"

    with open(mid_path, "wb") as f:
        midi.writeFile(f)

    subprocess.run(
        [
            "fluidsynth", "-ni",
            "-g", "0.85",
            "-R", "1", "-C", "1",
            "-r", "44100",
            "-F", str(wav_raw),
            sf2, str(mid_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Probe duration for clean fade-out
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav_raw)],
        check=True,
        capture_output=True,
        text=True,
    )
    dur = float(probe.stdout.strip())
    fade_start = max(1.0, dur - fade_out)

    af = (
        f"highpass=f=42,"
        f"{reverb_echo},"
        f"lowpass=f=12500,"
        f"afade=t=in:st=0:d={fade_in:.2f},"
        f"afade=t=out:st={fade_start:.2f}:d={fade_out:.2f},"
        f"loudnorm=I=-16:TP=-1.5:LRA=11"
    )

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(wav_raw),
            "-af", af,
            "-ar", "44100", "-ac", "2",
            "-codec:a", "libmp3lame", "-b:a", "128k",
            str(mp3_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    mid_path.unlink(missing_ok=True)
    wav_raw.unlink(missing_ok=True)
    size_kb = mp3_path.stat().st_size / 1024
    print(f"Generated {mp3_path.name}: {dur:.1f}s, {size_kb:.0f} KiB")


def add_seq(midi: MIDIFile, track: int, ch: int, start: float, seq: list, vel: int = 86, gate: float = 0.96, transpose: int = 0) -> float:
    t = start
    for item in seq:
        pitch_name, dur = item[0], item[1]
        v = item[2] if len(item) > 2 else vel
        if pitch_name is not None:
            midi.addNote(track, ch, n(pitch_name) + transpose, t, dur * gate, max(18, min(127, v)))
        t += dur
    return t


def add_arp(midi: MIDIFile, track: int, ch: int, start: float, chord: list, step: float = 0.5, repeats: int = 1, vel: int = 58, gate: float = 1.8):
    t = start
    for _ in range(repeats):
        for p in chord:
            midi.addNote(track, ch, n(p), t, step * gate, vel)
            t += step


def add_pad(midi: MIDIFile, track: int, ch: int, start: float, chord: list, dur: float, vel: int = 50):
    for p in chord:
        midi.addNote(track, ch, n(p), start, dur, vel)


def build_hedwigs_theme(out_dir: Path, sf2: str):
    """
    Iconic Hedwig's Theme in E minor (3/8 feel, 1 beat = 1 eighth note).
    Three evolving sections (~90s):
      1) Intimate solo Celesta + delicate Harp & dark Cello pedal
      2) Soaring waltz (Section B) with Strings, Horn & Harp arpeggios
      3) Grand Orchestral Reprise (Section A' + B' peak + whisper Celesta coda)
    """
    # Tracks: 0 Celesta, 1 Harp, 2 Strings Ens, 3 Violin, 4 Cello/Bass, 5 French Horn, 6 Choir Aahs, 7 Timpani
    midi = MIDIFile(8, deinterleave=False)
    tempo = 160  # eighth notes per minute -> ~53 dotted-quarter waltz BPM
    midi.addTempo(0, 0, tempo)
    midi.addProgramChange(0, 0, 0, 8)   # Celesta
    midi.addProgramChange(1, 1, 0, 46)  # Orchestral Harp
    midi.addProgramChange(2, 2, 0, 48)  # String Ensemble 1
    midi.addProgramChange(3, 3, 0, 40)  # Violin
    midi.addProgramChange(4, 4, 0, 42)  # Cello
    midi.addProgramChange(5, 5, 0, 60)  # French Horn
    midi.addProgramChange(6, 6, 0, 52)  # Choir Aahs
    midi.addProgramChange(7, 7, 0, 47)  # Timpani

    # Subtle volume balancing via CC7
    vols = [(0, 108), (1, 86), (2, 74), (3, 88), (4, 82), (5, 78), (6, 56), (7, 68)]
    for ch, v in vols:
        midi.addControllerEvent(ch, ch, 0, 7, v)

    # Exact Section A phrase (48 beats = 16 bars of 3 beats, starting on pickup B4)
    sec_a = [
        ("B4", 1.0, 82),
        ("E5", 1.5, 94), ("G5", 0.5, 86), ("F#5", 1.0, 88),
        ("E5", 2.0, 92), ("B5", 1.0, 100),
        ("A5", 3.0, 96),
        ("F#5", 3.0, 88),
        ("E5", 1.5, 92), ("G5", 0.5, 84), ("F#5", 1.0, 86),
        ("D#5", 2.0, 88), ("F5", 1.0, 82),
        ("B4", 5.0, 84), ("B4", 1.0, 80),
        ("E5", 1.5, 94), ("G5", 0.5, 86), ("F#5", 1.0, 88),
        ("E5", 2.0, 92), ("B5", 1.0, 102),
        ("D6", 2.0, 106), ("C#6", 1.0, 96),
        ("C6", 2.0, 102), ("G#5", 1.0, 88),
        ("C6", 1.5, 98), ("B5", 0.5, 90), ("A#5", 1.0, 94),
        ("A#4", 2.0, 80), ("G5", 1.0, 96),
        ("E5", 5.0, 92), ("G5", 1.0, 86),
    ]

    sec_b = [
        ("B5", 2.0, 96), ("G5", 1.0, 86),
        ("B5", 2.0, 96), ("G5", 1.0, 86),
        ("C6", 2.0, 102), ("B5", 1.0, 92),
        ("A#5", 2.0, 98), ("F#5", 1.0, 88),
        ("G5", 1.5, 92), ("B5", 0.5, 88), ("A#5", 1.0, 94),
        ("A#4", 2.0, 82), ("B4", 1.0, 88),
        ("B5", 5.0, 102), ("G5", 1.0, 88),
        ("B5", 2.0, 98), ("G5", 1.0, 88),
        ("B5", 2.0, 98), ("G5", 1.0, 88),
        ("D6", 2.0, 108), ("C#6", 1.0, 98),
        ("C6", 2.0, 104), ("G#5", 1.0, 90),
        ("C6", 1.5, 100), ("B5", 0.5, 92), ("A#5", 1.0, 96),
        ("A#4", 2.0, 84), ("G5", 1.0, 98),
        ("E5", 6.0, 96),
    ]

    # Harmonies aligned to bar start (beat 1 after 1-beat pickup)
    a_bars = [
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # 1 Em
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # 2 Em
        (["C3", "G3", "E4"], ["C4", "E4", "A4"]),       # 3 Am/C
        (["B2", "F#3", "D#4"], ["B3", "D#4", "F#4"]),   # 4 B
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # 5 Em
        (["B2", "F#3", "D#4"], ["D#4", "F#4", "A4"]),   # 6 B7
        (["B2", "F#3", "B3"], ["B3", "D#4", "F#4"]),    # 7 B
        (["B2", "F#3", "A3"], ["B3", "D#4", "F#4"]),    # 8 B7
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # 9 Em
        (["E3", "G3", "B3"], ["E4", "G4", "B4"]),       # 10 Em
        (["D3", "A3", "F#4"], ["D4", "F#4", "A4"]),     # 11 D/Bm
        (["C3", "G#3", "C4"], ["C4", "E4", "G#4"]),     # 12 C aug / Ab
        (["A2", "E3", "C4"], ["C4", "E4", "G4"]),       # 13 Am/C
        (["F#2", "C3", "A#3"], ["F#3", "A#3", "E4"]),   # 14 F#7b5
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # 15 Em
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # 16 Em
    ]

    b_bars = [
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # Em
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # Em
        (["C3", "G3", "E4"], ["C4", "E4", "G4"]),       # C
        (["F#2", "C#3", "A#3"], ["F#3", "A#3", "C#4"]), # F#
        (["E3", "B3", "G4"], ["E4", "G4", "A#4"]),      # Em/dim
        (["B2", "F#3", "D#4"], ["B3", "D#4", "F#4"]),   # B
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # Em
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # Em
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # Em
        (["E3", "B3", "G4"], ["E4", "G4", "B4"]),       # Em
        (["B2", "G3", "D4"], ["D4", "G4", "B4"]),       # G/B
        (["C3", "G#3", "E4"], ["C4", "E4", "G#4"]),     # C aug
        (["A2", "E3", "C4"], ["C4", "E4", "A4"]),       # Am
        (["F#2", "C3", "A#3"], ["F#3", "A#3", "E4"]),   # F#7b5
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # Em
        (["E3", "B3", "E4"], ["E4", "G4", "B4"]),       # Em
    ]

    # --- Pass 1: Mysterious Solo Celesta + Whisper Harp + Cello Pedal (beats 0..51) ---
    t = 2.0
    t = add_seq(midi, 0, 0, t, sec_a, gate=0.98)
    for i, (bass, harp) in enumerate(a_bars):
        bs = 3.0 + i * 3.0
        midi.addNote(4, 4, n(bass[0]), bs, 2.9, 54 if i % 2 == 0 else 46)
        if i in (0, 2, 4, 6, 8, 10, 12, 14):
            add_arp(midi, 1, 1, bs, harp, step=1.0, repeats=1, vel=52, gate=2.1)
        else:
            add_arp(midi, 1, 1, bs, list(reversed(harp)), step=1.0, repeats=1, vel=46, gate=1.8)
        if i >= 8:
            add_pad(midi, 2, 2, bs, harp, 2.95, vel=38 + (i - 8) * 3)

    # --- Pass 2: Soaring Section B (beats 51..99) ---
    b_start = t
    add_seq(midi, 0, 0, b_start, sec_b, vel=94, gate=0.95)
    add_seq(midi, 3, 3, b_start, sec_b, vel=72, gate=0.97, transpose=0)
    for i, (bass, harp) in enumerate(b_bars):
        bs = b_start + i * 3.0
        midi.addNote(4, 4, n(bass[0]), bs, 2.85, 68)
        midi.addNote(4, 4, n(bass[1]), bs + 1.0, 1.85, 52)
        add_arp(midi, 1, 1, bs, [harp[0], harp[1], harp[2], harp[1], harp[2], harp[0]], step=0.5, repeats=1, vel=58, gate=1.9)
        add_pad(midi, 2, 2, bs, harp, 2.95, vel=56)
        if i % 2 == 0:
            midi.addNote(5, 5, n(bass[1]), bs, 2.6, 56)
        if i in (0, 4, 8, 12, 14):
            midi.addNote(7, 7, n("E2") if i % 4 == 0 else n("B1"), bs, 1.2, 60)

    # --- Pass 3: Grand Orchestral Section A' (beats ~99..148) ---
    a2_pickup = b_start + 47.0
    # Bridge beat B4 pickup into reprise
    midi.addNote(0, 0, n("B4"), a2_pickup, 0.98, 92)
    a2_start = a2_pickup + 1.0
    add_seq(midi, 0, 0, a2_pickup, sec_a, vel=100, gate=0.96)
    add_seq(midi, 3, 3, a2_pickup, sec_a, vel=88, gate=0.98)
    add_seq(midi, 5, 5, a2_pickup, sec_a, vel=68, gate=0.92, transpose=-12)
    for i, (bass, harp) in enumerate(a_bars):
        bs = a2_start + i * 3.0
        midi.addNote(4, 4, n(bass[0]), bs, 2.9, 78)
        midi.addNote(4, 4, n(bass[0]) - 12, bs, 2.9, 52)
        add_arp(midi, 1, 1, bs, [harp[0], harp[1], harp[2], harp[1], harp[2], harp[0]], step=0.5, repeats=1, vel=64, gate=1.9)
        add_pad(midi, 2, 2, bs, harp, 2.95, vel=68)
        add_pad(midi, 6, 6, bs, [harp[0], harp[2]], 2.95, vel=46)
        if i in (0, 3, 8, 10, 12, 14):
            midi.addNote(7, 7, n("E2") if i in (0, 8, 14) else n("B1"), bs, 1.5, 74)

    # --- Pass 4: Whispering Celesta Coda (grand swell -> soft candlelit loop tail) ---
    coda_start = a2_start + 48.0
    coda_seq = [
        ("B5", 2.0, 78), ("G5", 1.0, 70),
        ("F#5", 2.0, 72), ("D#5", 1.0, 64),
        ("E5", 3.0, 76),
        ("B4", 3.0, 66),
        ("E5", 1.5, 72), ("G5", 0.5, 66), ("F#5", 1.0, 64),
        ("E5", 6.0, 68),
    ]
    add_seq(midi, 0, 0, coda_start, coda_seq, gate=1.15)
    add_pad(midi, 2, 2, coda_start, ["E4", "G4", "B4"], 17.5, vel=40)
    add_pad(midi, 6, 6, coda_start + 6.0, ["E4", "B4"], 11.5, vel=32)
    add_arp(midi, 1, 1, coda_start, ["E3", "B3", "E4", "G4", "B4", "E5"], step=0.75, repeats=1, vel=50, gate=3.0)
    add_arp(midi, 1, 1, coda_start + 12.0, ["E3", "B3", "E4", "G4", "B4"], step=0.9, repeats=1, vel=40, gate=3.5)

    render_midi_to_mp3(midi, "hedwigs-theme", out_dir, sf2, fade_in=0.6, fade_out=2.8)


def build_hogwarts_great_hall(out_dir: Path, sf2: str):
    """Lush nocturnal castle waltz in D minor / F major (~76s) for Great Hall ambiance."""
    midi = MIDIFile(6, deinterleave=False)
    midi.addTempo(0, 0, 108)  # 3/4 waltz, quarter-note = 108 BPM
    midi.addProgramChange(0, 0, 0, 46)  # Harp
    midi.addProgramChange(1, 1, 0, 73)  # Flute
    midi.addProgramChange(2, 2, 0, 48)  # Strings
    midi.addProgramChange(3, 3, 0, 8)   # Celesta
    midi.addProgramChange(4, 4, 0, 60)  # French Horn
    midi.addProgramChange(5, 5, 0, 42)  # Cello

    for ch, v in [(0, 88), (1, 92), (2, 70), (3, 76), (4, 68), (5, 76)]:
        midi.addControllerEvent(ch, ch, 0, 7, v)

    prog = [
        (["D3", "A3", "D4"], ["D4", "F4", "A4"]),
        (["C3", "G3", "C4"], ["C4", "E4", "G4"]),
        (["Bb2", "F3", "Bb3"], ["D4", "F4", "Bb4"]),
        (["A2", "E3", "A3"], ["C#4", "E4", "A4"]),
        (["D3", "A3", "D4"], ["D4", "F4", "A4"]),
        (["F3", "C4", "F4"], ["F4", "A4", "C5"]),
        (["G3", "D4", "G4"], ["D4", "G4", "Bb4"]),
        (["A2", "E3", "A3"], ["C#4", "E4", "A4"]),
    ]

    flute_a = [
        ("A4", 2.0), ("D5", 1.0), ("F5", 2.0), ("E5", 1.0),
        ("D5", 2.0), ("Bb4", 1.0), ("C#5", 3.0),
        ("D5", 2.0), ("F5", 1.0), ("A5", 2.0), ("G5", 1.0),
        ("F5", 1.5), ("D5", 0.5), ("E5", 1.0), ("A4", 3.0),
    ]
    flute_b = [
        ("F5", 2.0), ("G5", 1.0), ("A5", 2.0), ("F5", 1.0),
        ("E5", 2.0), ("D5", 1.0), ("C5", 3.0),
        ("Bb4", 2.0), ("D5", 1.0), ("F5", 2.0), ("E5", 1.0),
        ("D5", 3.0), ("A4", 3.0),
    ]

    # 4 cycles of 8 bars (32 bars * 3 = 96 beats) + 12-beat ending -> ~76s? At 108 BPM, 136 beats = 75.5s
    total_cycles = 4
    for cyc in range(total_cycles):
        base = cyc * 24.0
        for i, (bass, ch) in enumerate(prog):
            bs = base + i * 3.0
            midi.addNote(5, 5, n(bass[0]), bs, 2.9, 58 + (cyc % 2) * 10)
            add_arp(midi, 0, 0, bs, [ch[0], ch[1], ch[2], ch[1], ch[2], ch[0]], step=0.5, repeats=1, vel=54 + cyc * 3, gate=2.0)
            add_pad(midi, 2, 2, bs, ch, 2.95, vel=42 + cyc * 7)
            if cyc >= 1 and i % 2 == 0:
                midi.addNote(4, 4, n(ch[1]), bs, 2.7, 48 + cyc * 5)
            # Twinkling celesta sparkles
            if cyc in (0, 2, 3):
                midi.addNote(3, 3, n(ch[2]) + 12, bs + 1.5, 1.4, 52 + (cyc == 3) * 12)
        mel = flute_a if cyc % 2 == 0 else flute_b
        add_seq(midi, 1, 1, base, mel, vel=78 + (cyc == 2) * 14, gate=0.96)
        if cyc == 2:
            add_seq(midi, 3, 3, base, mel, vel=68, gate=1.05, transpose=12)

    # Gentle final chord + harp sweep
    end_t = total_cycles * 24.0
    add_seq(midi, 1, 1, end_t, [("F5", 2.0), ("E5", 1.0), ("D5", 6.0)], vel=74, gate=1.0)
    add_arp(midi, 0, 0, end_t, ["D3", "A3", "D4", "F4", "A4", "D5", "F5"], step=0.5, repeats=1, vel=60, gate=3.5)
    add_pad(midi, 2, 2, end_t, ["D4", "F4", "A4"], 10.5, vel=46)
    add_pad(midi, 5, 5, end_t, ["D2", "A2"], 10.5, vel=52)

    render_midi_to_mp3(
        midi, "hogwarts-great-hall", out_dir, sf2,
        fade_in=1.2, fade_out=3.2,
        reverb_echo="aecho=0.8:0.88:70|140:0.24|0.15",
    )


def build_diagon_mischief(out_dir: Path, sf2: str):
    """Playful sneaky wizard march/waltz in A minor (~72s) for Marauder's Map & Diagon Alley."""
    midi = MIDIFile(6, deinterleave=False)
    midi.addTempo(0, 0, 128)  # 4/4 bouncy march, 128 BPM -> 152 beats ~71s
    midi.addProgramChange(0, 0, 0, 45)  # Pizzicato Strings
    midi.addProgramChange(1, 1, 0, 70)  # Bassoon
    midi.addProgramChange(2, 2, 0, 71)  # Clarinet
    midi.addProgramChange(3, 3, 0, 9)   # Glockenspiel
    midi.addProgramChange(4, 4, 0, 6)   # Harpsichord
    midi.addProgramChange(5, 5, 0, 48)  # Strings sustain for bridge

    for ch, v in [(0, 90), (1, 92), (2, 86), (3, 72), (4, 62), (5, 56)]:
        midi.addControllerEvent(ch, ch, 0, 7, v)

    bass_walk = [
        "A2", "C3", "E3", "D#3", "D3", "F3", "E3", "G#2",
        "A2", "C3", "E3", "G3", "F3", "D3", "E3", "E2",
    ]
    sneaky_mel_a = [
        ("A4", 0.5), ("B4", 0.5), ("C5", 1.0), ("E5", 0.5), ("D#5", 0.5), ("E5", 1.0),
        ("F5", 0.5), ("E5", 0.5), ("D5", 1.0), ("C5", 0.5), ("B4", 0.5), ("G#4", 1.0),
        ("A4", 0.5), ("C5", 0.5), ("E5", 0.5), ("A5", 0.5), ("G5", 0.5), ("F#5", 0.5), ("F5", 1.0),
        ("E5", 0.75), ("D5", 0.25), ("C5", 0.5), ("B4", 0.5), ("A4", 2.0),
    ]
    sneaky_mel_b = [
        ("C5", 0.5), ("E5", 0.5), ("G5", 1.0), ("F5", 0.5), ("E5", 0.5), ("D5", 1.0),
        ("B4", 0.5), ("D5", 0.5), ("F5", 1.0), ("E5", 0.5), ("D5", 0.5), ("C5", 1.0),
        ("A4", 0.5), ("C5", 0.5), ("D#5", 0.5), ("E5", 0.5), ("G#5", 1.0), ("E5", 1.0),
        ("F5", 0.5), ("D5", 0.5), ("E5", 0.5), ("G#4", 0.5), ("A4", 2.0),
    ]

    # 8 phrases * 16 beats = 128 beats + 16 beat bridge = 144 beats (~67.5s) + ending = ~72s
    for idx in range(9):
        base = idx * 16.0
        for step_i, bp in enumerate(bass_walk):
            bt = base + step_i
            midi.addNote(1, 1, n(bp), bt, 0.42, 86)
            midi.addNote(0, 0, n(bp) + 12, bt + 0.5, 0.28, 66)
        # Harpsichord cheeky offbeat chords
        for bar in range(4):
            chord_notes = (["A3", "C4", "E4"] if bar in (0, 3) else (["D4", "F4", "A4"] if bar == 1 else ["B3", "E4", "G#4"]))
            add_pad(midi, 4, 4, base + bar * 4.0 + 1.0, chord_notes, 0.22, vel=52)
            add_pad(midi, 4, 4, base + bar * 4.0 + 3.0, chord_notes, 0.22, vel=48)
        mel = sneaky_mel_a if idx % 2 == 0 else sneaky_mel_b
        if idx % 3 == 2:
            add_seq(midi, 3, 3, base, mel, vel=76, gate=0.65, transpose=12)
            add_seq(midi, 0, 0, base, mel, vel=84, gate=0.45)
        else:
            add_seq(midi, 2, 2, base, mel, vel=84, gate=0.72)
            if idx >= 1:
                add_seq(midi, 3, 3, base, mel, vel=54, gate=0.5, transpose=12)
        if idx in (4, 5):
            add_pad(midi, 5, 5, base, ["A3", "C4", "E4"], 7.8, vel=38)
            add_pad(midi, 5, 5, base + 8.0, ["F3", "A3", "C4"], 3.8, vel=42)
            add_pad(midi, 5, 5, base + 12.0, ["E3", "G#3", "B3"], 3.8, vel=44)

    end_t = 9 * 16.0
    add_seq(midi, 1, 1, end_t, [("A2", 0.5), ("E3", 0.5), ("A3", 2.0)], vel=88, gate=0.6)
    add_seq(midi, 3, 3, end_t, [("A5", 0.5), ("C6", 0.5), ("E6", 0.5), ("A6", 2.5)], vel=74, gate=1.1)
    add_pad(midi, 0, 0, end_t + 1.0, ["A3", "C4", "E4", "A4"], 0.4, vel=90)

    render_midi_to_mp3(
        midi, "diagon-mischief", out_dir, sf2,
        fade_in=0.5, fade_out=2.2,
        reverb_echo="aecho=0.8:0.82:40|80:0.16|0.10",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", default="./out")
    args = parser.parse_args()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    sf2 = find_soundfont()
    print(f"Using SoundFont: {sf2}")
    build_hedwigs_theme(out_dir, sf2)
    build_hogwarts_great_hall(out_dir, sf2)
    build_diagon_mischief(out_dir, sf2)
    print("All 3 orchestral MP3 tracks completed.")


if __name__ == "__main__":
    main()
