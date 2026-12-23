import { BgmTrackId } from '../types/card';

// MIDI to Hz helper
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface NoteEvent {
  midi: number | null; // null = rest
  dur: number; // duration in beats
  pad?: number[]; // optional chord MIDI notes
}

// 1. Silent Night (Gentle 6/8 lullaby music box)
const SILENT_NIGHT: { tempoMs: number; notes: NoteEvent[] } = {
  tempoMs: 440,
  notes: [
    // "Si-lent night, ho-ly night"
    { midi: 79, dur: 1.5, pad: [48, 55, 64] }, // G5
    { midi: 81, dur: 0.5 }, // A5
    { midi: 79, dur: 1 }, // G5
    { midi: 76, dur: 3 }, // E5
    { midi: 79, dur: 1.5, pad: [48, 55, 64] },
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 1 },
    { midi: 76, dur: 3 },
    // "All is calm, all is bright"
    { midi: 86, dur: 2, pad: [55, 62, 71] }, // D6
    { midi: 86, dur: 1 },
    { midi: 83, dur: 3 }, // B5
    { midi: 84, dur: 2, pad: [48, 60, 67] }, // C6
    { midi: 84, dur: 1 },
    { midi: 79, dur: 3 }, // G5
    // "Round yon virgin mother and child"
    { midi: 81, dur: 2, pad: [53, 60, 69] }, // A5
    { midi: 81, dur: 1 },
    { midi: 84, dur: 1.5 }, // C6
    { midi: 83, dur: 0.5 }, // B5
    { midi: 81, dur: 1 }, // A5
    { midi: 79, dur: 1.5, pad: [48, 55, 64] }, // G5
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 1 },
    { midi: 76, dur: 3 },
    // "Sleep in heavenly peace"
    { midi: 86, dur: 2, pad: [55, 62, 67] }, // D6
    { midi: 86, dur: 1 },
    { midi: 89, dur: 1.5 }, // F6
    { midi: 86, dur: 0.5 }, // D6
    { midi: 83, dur: 1 }, // B5
    { midi: 84, dur: 3, pad: [48, 55, 64] }, // C6
    { midi: 88, dur: 3 }, // E6
    // Ending gentle resolve
    { midi: 84, dur: 1.5, pad: [55, 62, 71] },
    { midi: 79, dur: 0.5 },
    { midi: 76, dur: 1 },
    { midi: 79, dur: 1.5, pad: [48, 55, 64] },
    { midi: 77, dur: 0.5 },
    { midi: 74, dur: 1 },
    { midi: 72, dur: 4.5, pad: [48, 55, 60] },
  ],
};

// 2. Winter Starlight (O Christmas Tree / Tannenbaum crystal celesta)
const WINTER_BELLS: { tempoMs: number; notes: NoteEvent[] } = {
  tempoMs: 420,
  notes: [
    { midi: 72, dur: 1, pad: [53, 60, 69] }, // C5
    { midi: 77, dur: 1.5 }, // F5
    { midi: 77, dur: 0.5 },
    { midi: 77, dur: 1 },
    { midi: 79, dur: 1, pad: [48, 55, 64] }, // G5
    { midi: 81, dur: 1.5 }, // A5
    { midi: 81, dur: 0.5 },
    { midi: 81, dur: 1.5, pad: [53, 60, 69] },
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 1 }, // G5
    { midi: 81, dur: 1 }, // A5
    { midi: 82, dur: 1, pad: [50, 58, 65] }, // Bb5
    { midi: 76, dur: 1, pad: [48, 55, 64] }, // E5
    { midi: 79, dur: 1 }, // G5
    { midi: 77, dur: 2.5, pad: [53, 60, 69] }, // F5
    { midi: 84, dur: 1, pad: [53, 60, 69] }, // C6
    { midi: 84, dur: 0.5 },
    { midi: 81, dur: 0.5 },
    { midi: 86, dur: 2, pad: [50, 58, 65] }, // D6
    { midi: 84, dur: 1 },
    { midi: 84, dur: 0.5 },
    { midi: 82, dur: 0.5 },
    { midi: 82, dur: 2, pad: [48, 55, 64] }, // Bb5
    { midi: 82, dur: 1 },
    { midi: 82, dur: 0.5 },
    { midi: 79, dur: 0.5 },
    { midi: 84, dur: 2, pad: [48, 55, 64] }, // C6
    { midi: 82, dur: 1 },
    { midi: 82, dur: 0.5 },
    { midi: 81, dur: 0.5 },
    { midi: 81, dur: 3, pad: [53, 60, 69] }, // A5
  ],
};

// 3. We Wish You Joy (Festive cheerful music box)
const JOY_CHIMES: { tempoMs: number; notes: NoteEvent[] } = {
  tempoMs: 360,
  notes: [
    { midi: 74, dur: 1, pad: [55, 62, 71] }, // D5
    { midi: 79, dur: 1 }, // G5
    { midi: 79, dur: 0.5 },
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 0.5 },
    { midi: 78, dur: 0.5 },
    { midi: 76, dur: 1, pad: [48, 55, 64] }, // E5
    { midi: 76, dur: 1 },
    { midi: 76, dur: 1 },
    { midi: 81, dur: 1, pad: [50, 57, 66] }, // A5
    { midi: 81, dur: 0.5 },
    { midi: 83, dur: 0.5 },
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 0.5 },
    { midi: 78, dur: 1 }, // F#5
    { midi: 74, dur: 1 },
    { midi: 74, dur: 1 },
    { midi: 83, dur: 1, pad: [52, 59, 67] }, // B5
    { midi: 83, dur: 0.5 },
    { midi: 84, dur: 0.5 },
    { midi: 83, dur: 0.5 },
    { midi: 81, dur: 0.5 },
    { midi: 79, dur: 1, pad: [48, 55, 64] }, // G5
    { midi: 76, dur: 1 },
    { midi: 74, dur: 0.5 },
    { midi: 74, dur: 0.5 },
    { midi: 76, dur: 1, pad: [50, 57, 66] },
    { midi: 81, dur: 1 },
    { midi: 78, dur: 1 },
    { midi: 79, dur: 3, pad: [55, 62, 71] }, // G5
  ],
};

const TRACKS: Record<BgmTrackId, { tempoMs: number; notes: NoteEvent[] }> = {
  'silent-night': SILENT_NIGHT,
  'winter-bells': WINTER_BELLS,
  'joy-chimes': JOY_CHIMES,
};

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private isPlaying = false;
  private currentTrack: BgmTrackId = 'silent-night';
  private timerId: number | null = null;
  private noteIndex = 0;
  private listeners = new Set<(playing: boolean) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master chain: warm lowpass -> soft gain -> destination
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.55;

      const warmFilter = this.ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 5200;

      // Create lush procedural hall reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(this.ctx, 2.1, 2.6);

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.72;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.36;

      this.masterGain.connect(dryGain);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);

      dryGain.connect(warmFilter);
      wetGain.connect(warmFilter);
      warmFilter.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createImpulseResponse(
    ctx: AudioContext,
    duration: number,
    decay: number
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const n = i / length;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay);
      }
    }
    return impulse;
  }

  private playCelestaNote(freq: number, durationSec: number, volume = 0.22) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Fundamental sine
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Gentle bell overtone (2x)
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.014);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.6, durationSec * 1.45));

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * 0.22, now + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.32);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.masterGain);
    g2.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.7, durationSec * 1.55));
    osc2.stop(now + 0.4);
  }

  private playPadChord(midis: number[], durationSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    midis.forEach((m) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(m), now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.7);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + durationSec + 0.8);
    });
  }

  private scheduleNext = () => {
    if (!this.isPlaying) return;
    const track = TRACKS[this.currentTrack];
    const event = track.notes[this.noteIndex % track.notes.length];
    const durMs = event.dur * track.tempoMs;
    const durSec = durMs / 1000;

    if (event.midi !== null) {
      this.playCelestaNote(midiToFreq(event.midi), durSec, 0.22);
    }
    if (event.pad && event.pad.length > 0) {
      this.playPadChord(event.pad, Math.max(1.8, durSec * 2));
    }

    this.noteIndex = (this.noteIndex + 1) % track.notes.length;
    this.timerId = window.setTimeout(this.scheduleNext, durMs);
  };

  public startBgm(track?: BgmTrackId) {
    if (track) {
      this.currentTrack = track;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.isPlaying) {
      if (track) {
        this.stopBgm(false);
      } else {
        return;
      }
    }

    this.isPlaying = true;
    this.noteIndex = 0;
    this.notify();
    this.scheduleNext();
  }

  public stopBgm(notifyListeners = true) {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (notifyListeners) this.notify();
  }

  public toggleBgm(track?: BgmTrackId): boolean {
    if (this.isPlaying) {
      this.stopBgm();
      return false;
    } else {
      this.startBgm(track);
      return true;
    }
  }

  public setTrack(track: BgmTrackId) {
    const wasPlaying = this.isPlaying;
    this.currentTrack = track;
    if (wasPlaying) {
      this.stopBgm(false);
      this.startBgm(track);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public subscribe(cb: (playing: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  // Sparkling ascending chimes when card opens
  public playUnwrapChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const arp = [72, 76, 79, 84, 88, 91, 96];
    arp.forEach((midi, idx) => {
      window.setTimeout(() => {
        if (this.ctx) {
          this.playCelestaNote(midiToFreq(midi), 0.9, 0.16);
        }
      }, idx * 75);
    });
  }

  // Musical ornament / bulb / star chime on tap
  public playBellTap(index = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const pentatonic = [79, 81, 83, 86, 88, 91, 93, 96];
    const midi = pentatonic[Math.abs(index) % pentatonic.length];
    this.playCelestaNote(midiToFreq(midi), 0.75, 0.18);
  }

  // Soft magic sparkle burst
  public playSparkleBurst() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [88, 91, 95, 98];
    notes.forEach((m, i) => {
      window.setTimeout(() => {
        if (this.ctx) this.playCelestaNote(midiToFreq(m), 0.55, 0.1);
      }, i * 55);
    });
  }
}

export const audioEngine = new HolidayAudioEngine();
