export class CosmicSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mainFilter: BiquadFilterNode | null = null;
  private delay: DelayNode | null = null;
  private isPlaying = false;
  private nextNoteTime = 0;
  private timerID: number | null = null;

  // Pentatonic scale (C Major extended) for a peaceful, ethereal vibe
  private scale = [
    130.81, // C3
    146.83, // D3
    164.81, // E3
    196.00, // G3
    220.00, // A3
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
  ];

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContext();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    // Warmth filter
    this.mainFilter = this.ctx.createBiquadFilter();
    this.mainFilter.type = 'lowpass';
    this.mainFilter.frequency.value = 2500;

    // Cosmic Delay to simulate vast space
    this.delay = this.ctx.createDelay(4.0);
    this.delay.delayTime.value = 2.0; // 2 seconds echo
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.55; 
    
    // Feedback loop
    this.delay.connect(feedback);
    feedback.connect(this.delay);

    // Audio Routing
    this.delay.connect(this.mainFilter);
    this.masterGain.connect(this.mainFilter);
    this.mainFilter.connect(this.ctx.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.init();
    
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }

    this.isPlaying = true;
    this.nextNoteTime = this.ctx!.currentTime + 0.5;
    
    // Gentle fade in
    this.masterGain!.gain.cancelScheduledValues(this.ctx!.currentTime);
    this.masterGain!.gain.setValueAtTime(0, this.ctx!.currentTime);
    this.masterGain!.gain.linearRampToValueAtTime(0.4, this.ctx!.currentTime + 3);

    this.playDrone();
    this.schedule();
  }

  stop() {
    if (!this.isPlaying || !this.ctx) return;
    this.isPlaying = false;
    
    if (this.timerID !== null) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }

    // Long, graceful fade out
    this.masterGain!.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain!.gain.setValueAtTime(this.masterGain!.gain.value, this.ctx.currentTime);
    this.masterGain!.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 3);
    
    setTimeout(() => {
      if (!this.isPlaying && this.ctx && this.ctx.state !== 'suspended') {
        this.ctx.suspend();
      }
    }, 4000);
  }

  private playDrone() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = 65.41; // C2 deep base drone

    gain.gain.value = 0.15;
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.start();
    // Drone stays active while playing, silenced by masterGain during stop
  }

  private schedule = () => {
    if (!this.isPlaying || !this.ctx) return;
    
    const scheduleAheadTime = 1.0;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.playRandomNote(this.nextNoteTime);
      // Play notes sporadically every 2-7 seconds
      this.nextNoteTime += 2 + Math.random() * 5;
    }
    
    this.timerID = window.setTimeout(this.schedule, 500);
  }

  // Phase melodic cues
  playPhaseSound(phaseIndex: number) {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const time = this.ctx.currentTime;
    
    if (phaseIndex === 0) {
      // Inhale (4s): Clear awakening ascending arpeggio immediately at the start
      const arpeggio = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      arpeggio.forEach((freq, idx) => {
        this.playPluck(freq, time + (idx * 0.15), 3); // Fast pluck to mark the start
        this.playEtherealBell(freq, time + (idx * 0.9), 3.5); // Slower following melody
      });
      this.playBreathPad(150, 400, 4, time);
    } else if (phaseIndex === 1) {
      // Hold (7s): Grounding, deep singular bell strike (Singing bowl effect)
      this.playSingingBowl(196.00, time, 7); // G3
      this.playEtherealBell(392.00, time + 0.2, 7); // G4 octave harmony
      this.playEtherealBell(587.33, time + 0.4, 7); // D5 perfect fifth
      this.playBreathPad(400, 380, 7, time);
    } else if (phaseIndex === 2) {
      // Exhale (8s): Warm, descending release chords
      const releaseChord = [349.23, 293.66, 220.00]; // F4, D4, A3
      releaseChord.forEach((freq, idx) => {
        this.playPluck(freq, time + (idx * 0.2), 4);
      });
      
      const descendingCascade = [349.23, 261.63, 196.00, 130.81]; // F4, C4, G3, C3
      descendingCascade.forEach((freq, idx) => {
        this.playEtherealBell(freq, time + 1.0 + (idx * 1.5), 6); 
      });
      this.playBreathPad(380, 100, 8, time);
    }
  }

  // Helper for crisp pluck (harp-like) to create sharp transients for time markers
  private playPluck(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.masterGain || !this.delay) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle'; // Slightly more harmonic content than sine
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.05, time + 0.05); // Very soft, slightly slower fast attack to avoid clicks
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration); // Long decay

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delay);
    
    osc.start(time);
    osc.stop(time + duration);
  }

  // Helper for deep resonating bowl
  private playSingingBowl(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.masterGain || !this.delay) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = freq;
    
    osc2.type = 'sine';
    osc2.frequency.value = freq * 1.01; // Slight detune for beating effect

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.15, time + 0.8); // Softer, slower, deeper attack to avoid clipping
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delay);
    
    osc.start(time);
    osc2.start(time);
    osc.stop(time + duration);
    osc2.stop(time + duration);
  }

  private playEtherealBell(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.masterGain || !this.delay) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine'; // pure calm tone
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.06, time + 1.2); // Slower gentle attack, lower volume
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delay); // washed in reverb/delay
    
    osc.start(time);
    osc.stop(time + duration);
  }

  private playBreathPad(startFreq: number, endFreq: number, duration: number, time: number) {
    if (!this.ctx || !this.masterGain || !this.delay) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + duration);

    gain.gain.setValueAtTime(0, time);
    // Swelling volume like a breath
    gain.gain.linearRampToValueAtTime(0.03, time + (duration * 0.4));
    gain.gain.linearRampToValueAtTime(0, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delay);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playRandomNote(time: number) {
    if (!this.ctx || !this.masterGain || !this.delay) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Triangle wave for smooth, flute/bell-like tones
    osc.type = 'triangle';
    const freq = this.scale[Math.floor(Math.random() * this.scale.length)];
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, time);
    // Soft organic attack
    gain.gain.linearRampToValueAtTime(0.05 + (Math.random() * 0.03), time + 2);
    // Very long ambient release
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 8);

    osc.connect(gain);
    
    // Add raw sound + echo delay for vastness
    gain.connect(this.masterGain);
    gain.connect(this.delay);

    osc.start(time);
    osc.stop(time + 9);
  }
}

export const cosmicSynth = new CosmicSynth();
