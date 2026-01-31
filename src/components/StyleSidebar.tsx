import type { CaptionStyle } from '../types';
import { Type, Palette, Sparkles } from 'lucide-react';
import { cn } from '../utils/cn';

interface StyleSidebarProps {
    style: CaptionStyle;
    onStyleChange: (style: Partial<CaptionStyle>) => void;
    isGreenScreenEnabled: boolean;
    onGreenScreenToggle: (enabled: boolean) => void;
}

export function StyleSidebar({ style, onStyleChange, isGreenScreenEnabled, onGreenScreenToggle }: StyleSidebarProps) {
    return (
        <div className="w-80 border-l border-white/10 bg-[#0f0f0f] h-full overflow-y-auto p-6 space-y-8 scrollbar-hide">
            <section>
                <div className="flex items-center gap-2 mb-4 text-emerald-400 font-semibold">
                    <Sparkles size={18} />
                    <span>Quick Settings</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-sm text-white/70">Green Screen Removal</span>
                    <button
                        onClick={() => onGreenScreenToggle(!isGreenScreenEnabled)}
                        className={cn(
                            "w-10 h-6 rounded-full transition-colors relative",
                            isGreenScreenEnabled ? "bg-emerald-500" : "bg-white/10"
                        )}
                    >
                        <div className={cn(
                            "absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform",
                            isGreenScreenEnabled ? "translate-x-4" : "translate-x-0"
                        )} />
                    </button>
                </div>
            </section>

            <section>
                <div className="flex items-center gap-2 mb-4 text-white/90 font-semibold">
                    <Type size={18} />
                    <span>Typography</span>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs text-white/40 mb-1.5 block">Font Size</label>
                        <input
                            type="range"
                            min="24"
                            max="72"
                            value={style.fontSize}
                            onChange={(e) => onStyleChange({ fontSize: parseInt(e.target.value) })}
                            className="w-full accent-emerald-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-white/20 mt-1">
                            <span>24px</span>
                            <span>{style.fontSize}px</span>
                            <span>72px</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-white/40 mb-1.5 block">Position</label>
                            <select
                                value={style.position}
                                onChange={(e) => onStyleChange({ position: e.target.value as CaptionStyle['position'] })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white"
                            >
                                <option value="top">Top</option>
                                <option value="center">Center</option>
                                <option value="bottom">Bottom</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-white/40 mb-1.5 block">Animation</label>
                            <select
                                value={style.animation}
                                onChange={(e) => onStyleChange({ animation: e.target.value as CaptionStyle['animation'] })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white"
                            >
                                <option value="none">None</option>
                                <option value="pop-in">Pop-in</option>
                                <option value="typewriter">Typewriter</option>
                                <option value="fade">Fade</option>
                                <option value="slide-up">Slide-up</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            <section>
                <div className="flex items-center gap-2 mb-4 text-white/90 font-semibold">
                    <Palette size={18} />
                    <span>Colors & Style</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-white/40 mb-1.5 block">Text Color</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={style.color}
                                onChange={(e) => onStyleChange({ color: e.target.value })}
                                className="w-full h-8 bg-transparent rounded cursor-pointer"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-white/40 mb-1.5 block">Background</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={style.backgroundColor}
                                onChange={(e) => onStyleChange({ backgroundColor: e.target.value })}
                                className="w-full h-8 bg-transparent rounded cursor-pointer"
                            />
                        </div>
                    </div>
                </div>
                <div className="mt-4 flex gap-4">
                    <button
                        onClick={() => onStyleChange({ shadow: !style.shadow })}
                        className={cn("flex-1 p-2 rounded-lg border transition-all", style.shadow ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-white/50")}
                    >
                        <span className="text-xs">Shadow</span>
                    </button>
                    <button
                        onClick={() => onStyleChange({ glow: !style.glow })}
                        className={cn("flex-1 p-2 rounded-lg border transition-all", style.glow ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-white/50")}
                    >
                        <span className="text-xs">Glow</span>
                    </button>
                </div>
            </section>
        </div>
    );
}
