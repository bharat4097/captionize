import type { Caption } from '../types';
import { Clock } from 'lucide-react';

interface TimelineProps {
    captions: Caption[];
    onCaptionChange: (id: string, text: string) => void;
}

export function Timeline({ captions, onCaptionChange }: TimelineProps) {
    return (
        <div className="bg-[#0f0f0f] border-t border-white/10 p-6 h-64 overflow-y-auto">
            <div className="flex items-center gap-2 mb-4 text-white/50 text-sm font-medium">
                <Clock size={16} />
                <span>Caption Timeline</span>
            </div>

            <div className="space-y-3">
                {captions.map((caption) => (
                    <div key={caption.id} className="flex gap-4 items-start group">
                        <div className="w-24 shrink-0 pt-2">
                            <span className="text-[10px] font-mono text-white/30 bg-white/5 px-2 py-1 rounded">
                                {caption.start.toFixed(2)}s - {caption.end.toFixed(2)}s
                            </span>
                        </div>
                        <div className="flex-1">
                            <input
                                type="text"
                                value={caption.text}
                                onChange={(e) => onCaptionChange(caption.id, e.target.value)}
                                className="w-full bg-white/5 border border-white/5 focus:border-emerald-500/50 focus:ring-0 rounded-xl px-4 py-2 text-sm text-white transition-all"
                            />
                        </div>
                    </div>
                ))}
                {captions.length === 0 && (
                    <div className="h-32 flex items-center justify-center border-2 border-dashed border-white/5 rounded-2xl">
                        <p className="text-white/20 text-sm italic">No captions generated yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}
