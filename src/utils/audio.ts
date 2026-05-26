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
    this.masterGain!.gain.linearRampToValueAtTime(0.6, this.ctx!.currentTime + 3);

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
    gain.gain.linearRampToValueAtTime(0.1 + (Math.random() * 0.1), time + 2);
    // Very long ambient release
    gain.gain.exponentialRampToValueAtTime(0.001, time + 8);

    osc.connect(gain);
    
    // Add raw sound + echo delay for vastness
    gain.connect(this.masterGain);
    gain.connect(this.delay);

    osc.start(time);
    osc.stop(time + 9);
  }
}

export const cosmicSynth = new CosmicSynth();
