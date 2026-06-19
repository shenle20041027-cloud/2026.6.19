import React, { useEffect, useRef, useState } from 'react';
import { AppConfig } from '../types';
import { AudioAnalyzer } from '../lib/AudioAnalyzer';
import { VisualEngine } from '../lib/VisualEngine';

interface Props {
  config: AppConfig;
  audioAnalyzerRef: React.MutableRefObject<AudioAnalyzer | null>;
}

export const VisualizerCanvas: React.FC<Props> = ({ config, audioAnalyzerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visualEngineRef = useRef<VisualEngine | null>(null);
  const animationFrameId = useRef<number>(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (!visualEngineRef.current) {
      visualEngineRef.current = new VisualEngine(canvasRef.current, config);
    } else {
      visualEngineRef.current.updateConfig(config);
    }
  }, [config]);

  useEffect(() => {
    const handleResize = () => {
      visualEngineRef.current?.resize();
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const renderLoop = () => {
      if (visualEngineRef.current && audioAnalyzerRef.current) {
         // Get current audio data
         const audioData = audioAnalyzerRef.current.analyze(
           config.visual.beat.sensitivity, 
           config.visual.beat.decay
         );
         
         // Try to render frame based on target FPS
         visualEngineRef.current.render(audioData, config.performance.targetFps);
      }
      animationFrameId.current = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId.current);
    };
  }, [config]);

  return (
    <div className="w-full h-full bg-black relative overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full"
      />
    </div>
  );
};
