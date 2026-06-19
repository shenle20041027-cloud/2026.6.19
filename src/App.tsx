/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { AppConfig } from './types';
import { AudioAnalyzer } from './lib/AudioAnalyzer';
import { ControlPanel } from './components/ControlPanel';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import { Menu, X } from 'lucide-react';
import { cn } from './lib/utils';

const DEFAULT_CONFIG: AppConfig = {
  language: 'en',
  mode: 'design',
  device: 'desktop',
  performance: {
    targetFps: 60,
    particleLimit: 500,
    autoDegrade: true,
    currentFps: 60
  },
  audio: {
    source: 'none'
  },
  visual: {
    bass: { spatialStrength: 1.0, zoomIntensity: 0.8, backgroundMotion: 0.5 },
    mid: { movement: 1.0, rotationSpeed: 1.0, layoutShift: 0.5 },
    high: { particleDensity: 0.8, noiseIntensity: 0.5, flickerRate: 0.3 },
    beat: { enabled: true, sensitivity: 0.7, decay: 0.5 }
  }
};

export default function App() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const audioAnalyzerRef = useRef<AudioAnalyzer | null>(null);
  const [analyzerState, setAnalyzerState] = useState<string>('suspended');

  useEffect(() => {
    if (!audioAnalyzerRef.current) {
      audioAnalyzerRef.current = new AudioAnalyzer();
    }
  }, []);

  // Update layout when device type changes in config
  useEffect(() => {
     if (config.device === 'mobile') {
        setConfig(p => ({ ...p, performance: { ...p.performance, targetFps: 30, particleLimit: 300 } }));
     } else {
        setConfig(p => ({ ...p, performance: { ...p.performance, targetFps: 60, particleLimit: 800 } }));
     }
  }, [config.device]);

  const handleMicRequest = async () => {
    if (audioAnalyzerRef.current) {
      await audioAnalyzerRef.current.startMic();
      setAnalyzerState(audioAnalyzerRef.current.getContextState());
    }
  };

  const handleSystemAudioRequest = async () => {
     if (audioAnalyzerRef.current) {
      await audioAnalyzerRef.current.startSystemAudio();
      setAnalyzerState(audioAnalyzerRef.current.getContextState());
    }
  };

  const handleFileUpload = async (file: File) => {
    if (audioAnalyzerRef.current) {
      await audioAnalyzerRef.current.playFile(file);
      setAnalyzerState(audioAnalyzerRef.current.getContextState());
    }
  };

  const handleStopAudio = () => {
     if (audioAnalyzerRef.current) {
      audioAnalyzerRef.current.stop();
      setAnalyzerState('suspended');
    }
  }

  return (
    <div className="flex flex-col h-screen w-full bg-[#050505] overflow-hidden font-sans text-[#E0E0E0] select-none">
      
      <main className="flex-1 flex overflow-hidden relative">
        {/* Mobile Toggle Button */}
        <button 
          className="fixed top-4 right-4 z-50 p-2 bg-black/60 backdrop-blur rounded-full border border-white/10 md:hidden"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Main Visualizer Area */}
        <div className={cn(
          "flex-1 relative transition-all duration-300 bg-black",
          // When simulating mobile device layout
          config.device === 'mobile' ? 'max-w-md mx-auto border-x border-white/10 shadow-2xl shadow-[#00FF41]/5' : 'w-full'
        )}>
          {/* Background Grid for technical vibe */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          
          <VisualizerCanvas config={config} audioAnalyzerRef={audioAnalyzerRef} />
          
          {/* Floating Legend overlay on main canvas */}
          <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
            <div className="flex items-center gap-3 bg-black/60 border border-white/10 px-3 py-1.5 rounded backdrop-blur-sm">
              <div className="w-1.5 h-1.5 bg-[#00FF41] animate-pulse"></div>
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#00FF41]">Mode: {config.mode === 'design' ? 'Design (Debug)' : 'Stage (Performance)'}</span>
            </div>
          </div>
        </div>

        {/* Sidebar Control Panel */}
        <div className={cn(
          "absolute md:relative right-0 h-full z-40 transition-transform duration-300 transform",
          isSidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        )}>
          <ControlPanel 
            config={config} 
            setConfig={setConfig} 
            analyzerState={analyzerState}
            onMicRequest={handleMicRequest}
            onSystemAudioRequest={handleSystemAudioRequest}
            onFileUploadRequest={handleFileUpload}
            onStopAudio={handleStopAudio}
          />
        </div>
      </main>

      {/* Bottom Bar Info */}
      <footer className="h-8 bg-black border-t border-white/10 flex items-center justify-between px-6 z-50 relative hidden md:flex">
        <div className="flex gap-6 text-[9px] font-mono text-white/30 tracking-tight uppercase">
          <span>SAMPLING_RATE: 48000HZ</span>
          <span>BUFFER_SIZE: 1024</span>
          <span>ENV: WEB_GL_2.0</span>
        </div>
        <div className="text-[9px] font-mono text-[#00FF41] uppercase tracking-wider">
          STATUS: {analyzerState === 'running' ? 'ACTIVE' : 'IDLE'}
        </div>
      </footer>
    </div>
  );
}

