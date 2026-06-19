export interface AppConfig {
  language: 'en' | 'zh';
  mode: 'performance' | 'design';
  device: 'desktop' | 'mobile';
  performance: {
    targetFps: 30 | 60;
    particleLimit: number;
    autoDegrade: boolean;
    currentFps: number;
  };
  audio: {
    source: 'mic' | 'file' | 'system' | 'none';
    fileName?: string;
  };
  visual: {
    bass: { spatialStrength: number; zoomIntensity: number; backgroundMotion: number };
    mid: { movement: number; rotationSpeed: number; layoutShift: number };
    high: { particleDensity: number; noiseIntensity: number; flickerRate: number };
    beat: { enabled: boolean; sensitivity: number; decay: number };
  };
}

export interface AudioData {
  bass: number; // 0-1
  mid: number; // 0-1
  high: number; // 0-1
  amplitude: number; // 0-1
  beat: boolean; // Is beat detected
  beatPulse: number; // 1 on beat, decays over time
  rawFrequencyData: Uint8Array;
}
