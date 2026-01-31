import { useRef, useState } from 'react';
import type { Caption, CaptionStyle } from '../types';
import { cn } from '../utils/cn';

interface VideoPreviewProps {
    url: string | null;
    captions: Caption[];
    style: CaptionStyle;
}

export function VideoPreview({ url, captions, style }: VideoPreviewProps) {
    const [currentTime, setCurrentTime] = useState(0);
    const videoRef = useRef<HTMLVideoElement>(null);

    const activeCaption = captions.find(c => currentTime >= c.start && currentTime <= c.end) || null;

    if (!url) {
        return (
            <div className="w-full aspect-video rounded-3xl bg-white/5 flex items-center justify-center border border-white/10">
                <p className="text-white/20">No media selected</p>
            </div>
        );
    }

    const getPositionClasses = () => {
        switch (style.position) {
            case 'top': return 'top-10 items-start';
            case 'center': return 'top-1/2 -translate-y-1/2 items-center';
            case 'bottom': return 'bottom-10 items-end';
            default: return 'bottom-10 items-end';
        }
    };

    return (
        <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl group">
            <video
                ref={videoRef}
                src={url}
                className="w-full h-full"
                controls
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            />

            <div className={cn("absolute inset-0 pointer-events-none flex flex-col px-8", getPositionClasses())}>
                <div className="w-full flex justify-center">
                    {activeCaption && (
                        <div
                            className={`text-center animate-${style.animation}`}
                            style={{
                                fontFamily: style.fontFamily,
                                fontSize: `${style.fontSize}px`,
                                color: style.color,
                                backgroundColor: style.backgroundColor,
                                padding: '4px 12px',
                                borderRadius: '8px',
                                fontWeight: 'bold',
                                textShadow: style.shadow ? '2px 2px 4px rgba(0,0,0,0.5)' : 'none',
                                boxShadow: style.glow ? `0 0 20px ${style.color}44` : 'none',
                                WebkitTextStroke: `${style.strokeWidth}px ${style.strokeColor}`,
                            }}
                        >
                            {activeCaption.text}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
