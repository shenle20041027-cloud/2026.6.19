import React from 'react';
import { AppConfig } from '../types';
import { i18n } from '../lib/i18n';
import { Settings, Mic, Upload, Monitor, Play, Pause, Activity, Globe, Sliders, Smartphone, Laptop, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  analyzerState: string;
  onMicRequest: () => void;
  onSystemAudioRequest: () => void;
  onFileUploadRequest: (file: File) => void;
  onStopAudio: () => void;
}

export const ControlPanel: React.FC<Props> = ({ config, setConfig, analyzerState, onMicRequest, onSystemAudioRequest, onFileUploadRequest, onStopAudio }) => {
  const t = i18n[config.language];

  const updateVisual = (category: keyof AppConfig['visual'], key: string, value: number | boolean) => {
    setConfig(prev => ({
      ...prev,
      visual: {
        ...prev.visual,
        [category]: {
          ...prev.visual[category],
          [key]: value
        }
      }
    }));
  };

  const updatePerformance = (key: keyof AppConfig['performance'], value: number | boolean) => {
     setConfig(prev => ({
       ...prev,
       performance: {
         ...prev.performance,
         [key]: value
       }
     }));
  }

  const Slider = ({ label, value, min, max, step, onChange, colorClass = "bg-white" }: any) => (
    <div className="flex flex-col gap-1 mb-3">
      <div className="flex justify-between text-[10px] mb-2 uppercase">
        <span>{label}</span>
        <span className="text-[#00FF41] font-mono">{Number(value).toFixed(2)}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-[2px] bg-white/10 appearance-none cursor-pointer accent-[#00FF41]"
      />
    </div>
  );

  return (
    <div className={cn(
      "flex flex-col h-full bg-black/20 backdrop-blur border-l border-white/10",
      "text-[#E0E0E0] overflow-y-auto no-scrollbar",
      config.device === 'mobile' ? 'w-full text-sm' : 'w-72 text-sm'
    )}>
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex justify-between items-center sticky top-0 bg-black/40 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-[#00FF41] rounded-sm flex items-center justify-center text-black font-bold">
            <Activity size={14} />
          </div>
          <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#00FF41]">{t.appTitle}</span>
        </div>
        <button 
          onClick={() => setConfig(p => ({ ...p, language: p.language === 'en' ? 'zh' : 'en' }))}
          className="px-2 py-1 bg-white/5 border border-white/10 rounded-full transition-colors flex items-center gap-1 text-[10px] uppercase font-bold text-white/40 hover:text-white"
        >
          {config.language.toUpperCase()}
        </button>
      </div>

      <div className="p-6 space-y-8">
        
        {/* Mode & Global Settings */}
        <section className="space-y-3">
          <h2 className="text-[10px] uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
            <Settings size={14} /> {t.modeSwitch}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setConfig(p => ({ ...p, mode: 'design' }))}
              className={cn("p-2 rounded border transition-colors flex items-center justify-center gap-2 text-xs", config.mode === 'design' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <Sliders size={14}/> {t.designMode.split(' ')[0]}
            </button>
            <button 
              onClick={() => setConfig(p => ({ ...p, mode: 'performance' }))}
              className={cn("p-2 rounded border transition-colors flex items-center justify-center gap-2 text-xs", config.mode === 'performance' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <Zap size={14}/> {t.performanceMode.split(' ')[0]}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
             <button 
              onClick={() => setConfig(p => ({ ...p, device: 'desktop' }))}
              className={cn("p-2 rounded border transition-colors flex items-center justify-center gap-2 text-xs", config.device === 'desktop' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <Laptop size={14}/> Desktop
            </button>
            <button 
              onClick={() => setConfig(p => ({ ...p, device: 'mobile' }))}
              className={cn("p-2 rounded border transition-colors flex items-center justify-center gap-2 text-xs", config.device === 'mobile' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <Smartphone size={14}/> Mobile
            </button>
          </div>
        </section>

        {/* Audio Input Section */}
        <section className="space-y-3">
          <h2 className="text-[10px] uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
            <Activity size={14} /> {t.audioInput}
          </h2>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                if (config.audio.source === 'mic') {
                  onStopAudio();
                  setConfig(p => ({ ...p, audio: { source: 'none' } }));
                } else {
                  onMicRequest();
                  setConfig(p => ({ ...p, audio: { source: 'mic' } }));
                }
              }}
              className={cn("p-3 rounded flex items-center justify-between transition-colors border", config.audio.source === 'mic' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <span className="text-xs font-medium flex items-center gap-2"><Mic size={14} className={config.audio.source === 'mic' ? 'animate-pulse' : ''} /> {t.micInput}</span>
              {config.audio.source === 'mic' && <div className="w-2 h-2 bg-[#00FF41] rounded-full animate-pulse"></div>}
            </button>

            <label className={cn("p-3 rounded flex items-center justify-between transition-colors cursor-pointer border", config.audio.source === 'file' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}>
              <span className="text-xs font-medium flex items-center gap-2 truncate"><Upload size={14} /> {config.audio.fileName || t.chooseFile}</span>
              {config.audio.source === 'file' && <div className="w-2 h-2 bg-[#00FF41] rounded-full animate-pulse"></div>}
              <input type="file" accept="audio/*" className="hidden" onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  setConfig(p => ({ ...p, audio: { source: 'file', fileName: file.name } }));
                  onFileUploadRequest(file);
                }
              }} />
            </label>

            <button
              onClick={() => {
                 if (config.audio.source === 'system') {
                    onStopAudio();
                    setConfig(p => ({ ...p, audio: { source: 'none' } }));
                 } else {
                   onSystemAudioRequest();
                   setConfig(p => ({ ...p, audio: { source: 'system' } }));
                 }
              }}
              className={cn("p-3 rounded flex items-center justify-between transition-colors border", config.audio.source === 'system' ? 'bg-[#00FF41]/10 border-[#00FF41]/50 text-[#00FF41]' : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100')}
            >
              <span className="text-xs font-medium flex items-center gap-2"><Monitor size={14} /> {t.systemAudio}</span>
              {config.audio.source === 'system' && <div className="w-2 h-2 bg-[#00FF41] rounded-full animate-pulse"></div>}
            </button>
          </div>
        </section>

        {/* Visual Mapping section */}
        {config.mode === 'design' && (
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
              <Sliders size={14} /> {t.visualMapping}
            </h2>

            <div className="space-y-6">
              {/* Bass */}
              <div>
                <h4 className="text-[10px] uppercase mb-2 text-white/60">Bass (Spatial)</h4>
                <Slider label={t.zoomIntensity} value={config.visual.bass.zoomIntensity} min={0} max={2} step={0.1} onChange={(v:any) => updateVisual('bass', 'zoomIntensity', v)} />
                <Slider label={t.bgMotion} value={config.visual.bass.backgroundMotion} min={0} max={1} step={0.05} onChange={(v:any) => updateVisual('bass', 'backgroundMotion', v)} />
              </div>
              
              {/* Mid */}
              <div className="border-t border-white/10 pt-4">
                <h4 className="text-[10px] uppercase mb-2 text-white/60">Mid (Motion)</h4>
                <Slider label={t.movement} value={config.visual.mid.movement} min={0} max={2} step={0.1} onChange={(v:any) => updateVisual('mid', 'movement', v)} />
                <Slider label={t.rotationSpeed} value={config.visual.mid.rotationSpeed} min={0} max={2} step={0.1} onChange={(v:any) => updateVisual('mid', 'rotationSpeed', v)} />
                <Slider label={t.layoutShift} value={config.visual.mid.layoutShift} min={0} max={2} step={0.1} onChange={(v:any) => updateVisual('mid', 'layoutShift', v)} />
              </div>

              {/* High */}
              <div className="border-t border-white/10 pt-4">
                <h4 className="text-[10px] uppercase mb-2 text-white/60">High (Texture)</h4>
                <Slider label={t.particleDensity} value={config.visual.high.particleDensity} min={0} max={2} step={0.1} onChange={(v:any) => updateVisual('high', 'particleDensity', v)} />
                <Slider label={t.flickerRate} value={config.visual.high.flickerRate} min={0} max={1} step={0.1} onChange={(v:any) => updateVisual('high', 'flickerRate', v)} />
              </div>

              {/* Beat */}
              <div className="border-t border-white/10 pt-4">
                <div className="p-4 border border-white/10 rounded-lg bg-gradient-to-br from-white/5 to-transparent">
                  <div className="font-mono flex justify-between items-center mb-2">
                    <h4 className="text-[10px] uppercase text-white/60">Beat Detector</h4>
                    <button onClick={() => updateVisual('beat', 'enabled', !config.visual.beat.enabled)} className={cn("px-2 py-0.5 border text-[9px] uppercase transition-colors tracking-widest", config.visual.beat.enabled ? 'border-[#FF0055] text-[#FF0055]' : 'border-white/10 text-white/40')}>
                      {config.visual.beat.enabled ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                  <Slider label={t.beatSensitivity} value={config.visual.beat.sensitivity} min={0} max={1} step={0.05} onChange={(v:any) => updateVisual('beat', 'sensitivity', v)} />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Performance tracking */}
        <section className="space-y-3 pb-8">
          <h2 className="text-[10px] uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
            <Zap size={14} /> {t.performancePanel}
          </h2>
          <div className="space-y-4">
             <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-[10px] text-white/40 uppercase">Frame Rate</span>
                <span className={cn("text-2xl font-mono", config.performance.currentFps >= config.performance.targetFps - 5 ? 'text-[#00FF41]' : 'text-[#FF0055]')}>
                  {config.performance.currentFps}<span className="text-[10px] ml-1">FPS</span>
                </span>
             </div>
             
             <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-[10px] text-white/40 uppercase">Max FPS</span>
                <div className="flex bg-white/5 rounded-full p-0.5 border border-white/10">
                   <button onClick={() => updatePerformance('targetFps', 30)} className={cn("px-3 py-1 text-[10px] uppercase font-bold rounded-full transition-colors", config.performance.targetFps===30?'bg-[#00FF41] text-black':'text-white/40')}>30</button>
                   <button onClick={() => updatePerformance('targetFps', 60)} className={cn("px-3 py-1 text-[10px] uppercase font-bold rounded-full transition-colors", config.performance.targetFps===60?'bg-[#00FF41] text-black':'text-white/40')}>60</button>
                </div>
             </div>

             <div className="pt-2">
                <Slider label="Particles Limit" value={config.performance.particleLimit} min={0} max={2000} step={100} onChange={(v:any) => updatePerformance('particleLimit', v)} />
             </div>
             
             <label className="flex items-center justify-between text-xs cursor-pointer border-t border-white/10 pt-4">
               <span className="text-white/60">Auto Degradation</span>
               <div className="w-8 h-4 bg-white/10 rounded-full relative overflow-hidden flex items-center justify-end px-1">
                 <input type="checkbox" checked={config.performance.autoDegrade} onChange={(e) => updatePerformance('autoDegrade', e.target.checked)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                 {config.performance.autoDegrade && <div className="absolute inset-0 bg-[#00FF41] w-full"></div>}
                 <div className={cn("w-2 h-2 bg-black rounded-full z-10 transition-transform", config.performance.autoDegrade ? '' : '-translate-x-4 bg-white/40')}></div>
               </div>
             </label>
          </div>
        </section>

      </div>
    </div>
  );
};
