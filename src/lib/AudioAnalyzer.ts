import { AudioData } from '../types';

export class AudioAnalyzer {
  private audioContext: AudioContext;
  private analyser: AnalyserNode;
  private sourceNode: MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null = null;
  private mediaElement: HTMLAudioElement | null = null;
  
  private dataArray: Uint8Array;
  private beatLastTime: number = 0;
  private beatPulse: number = 0;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.8;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
  }

  public getContextState() {
    return this.audioContext.state;
  }

  public async resumeContext() {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  private disconnectCurrent() {
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.mediaElement) {
      this.mediaElement.pause();
      this.mediaElement.src = '';
      this.mediaElement.remove();
      this.mediaElement = null;
    }
  }

  public async startMic() {
    this.disconnectCurrent();
    await this.resumeContext();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.sourceNode = this.audioContext.createMediaStreamSource(stream);
      this.sourceNode.connect(this.analyser);
    } catch (err) {
      console.error('Error accessing microphone', err);
    }
  }

  public async startSystemAudio() {
    this.disconnectCurrent();
    await this.resumeContext();
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: 1, height: 1 }, 
        audio: true
      });
      // We only need the audio
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length > 0) {
        const audioStream = new MediaStream([audioTracks[0]]);
        this.sourceNode = this.audioContext.createMediaStreamSource(audioStream);
        this.sourceNode.connect(this.analyser);
      } else {
        stream.getTracks().forEach(t => t.stop());
        throw new Error("No audio track selected");
      }
    } catch (err) {
      console.error('Error accessing system audio', err);
    }
  }

  public async playFile(file: File) {
    this.disconnectCurrent();
    await this.resumeContext();
    
    this.mediaElement = new Audio(URL.createObjectURL(file));
    this.mediaElement.loop = true;
    this.mediaElement.play();
    
    this.sourceNode = this.audioContext.createMediaElementSource(this.mediaElement);
    this.sourceNode.connect(this.analyser);
    this.analyser.connect(this.audioContext.destination); // Route file output to speakers
  }

  public stop() {
    this.disconnectCurrent();
  }

  private getAverage(array: Uint8Array, startIndex: number, endIndex: number): number {
    let sum = 0;
    for (let i = startIndex; i < endIndex; i++) {
        sum += array[i];
    }
    return (sum / (endIndex - startIndex)) / 255;
  }

  public analyze(beatSensitivity: number, decayRate: number): AudioData {
    this.analyser.getByteFrequencyData(this.dataArray);
    
    // Frequency ranges for 1024 fftSize (512 bins). Sample rate usually ~44.1kHz or ~48kHz
    // Bin size ~43Hz
    const bass = this.getAverage(this.dataArray, 0, 5);    // 0 - 215 Hz
    const mid = this.getAverage(this.dataArray, 6, 46);    // 258 - 1978 Hz
    const high = this.getAverage(this.dataArray, 47, 250); // 2021+ Hz
    const amplitude = this.getAverage(this.dataArray, 0, this.dataArray.length);

    // Simple beat detection based on energy jump in bass
    let beat = false;
    const now = performance.now();
    const beatThreshold = 0.5 + (1 - beatSensitivity) * 0.4; // Map sensitivity (0-1) to threshold
    
    if (bass > beatThreshold && (now - this.beatLastTime) > 300) { // 300ms debounce
      beat = true;
      this.beatLastTime = now;
      this.beatPulse = 1.0;
    }

    // Decay the beat pulse
    this.beatPulse = Math.max(0, this.beatPulse - (decayRate * 0.05));

    return {
      bass,
      mid,
      high,
      amplitude,
      beat,
      beatPulse: this.beatPulse,
      rawFrequencyData: new Uint8Array(this.dataArray)
    };
  }
}
