export type AssetType = 'video' | 'audio' | 'text';

export interface Caption {
    id: string;
    start: number;
    end: number;
    text: string;
}

export interface CaptionStyle {
    fontFamily: string;
    fontSize: number;
    color: string;
    backgroundColor: string;
    strokeColor: string;
    strokeWidth: number;
    position: 'top' | 'center' | 'bottom';
    verticalMargin: number;
    animation: 'none' | 'pop-in' | 'typewriter' | 'fade' | 'slide-up';
    shadow: boolean;
    glow: boolean;
}

export interface ProcessingState {
    status: 'idle' | 'loading' | 'processing' | 'completed' | 'error';
    progress: number;
    message: string;
}

export interface AppState {
    assetType: AssetType | null;
    file: File | null;
    text: string;
    captions: Caption[];
    style: CaptionStyle;
    isGreenScreenRemovalEnabled: boolean;
}
