import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileVideo, FileAudio, Type } from 'lucide-react';
import { cn } from '../utils/cn';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    onTextSubmit: (text: string) => void;
}

export function FileUpload({ onFileSelect, onTextSubmit }: FileUploadProps) {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'video/*': ['.mp4', '.mov', '.webm'],
            'audio/*': ['.mp3', '.wav']
        },
        multiple: false
    });

    return (
        <div className="space-y-8 w-full max-w-2xl mx-auto">
            <div
                {...getRootProps()}
                className={cn(
                    "relative group border-2 border-dashed rounded-3xl p-12 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center",
                    isDragActive ? "border-emerald-500 bg-emerald-500/5" : "border-white/10 hover:border-emerald-500/50 hover:bg-white/5"
                )}
            >
                <input {...getInputProps()} />
                <div className="mb-6 p-4 rounded-full bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform duration-300">
                    <Upload size={32} />
                </div>
                <h3 className="text-2xl font-semibold mb-2 text-white">Upload your media</h3>
                <p className="text-white/50 mb-6">Drag and drop MP4, MOV, MP3 or WAV files</p>

                <div className="flex gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-xs text-white/70">
                        <FileVideo size={14} /> Video
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-xs text-white/70">
                        <FileAudio size={14} /> Audio
                    </div>
                </div>
            </div>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/5"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#0a0a0a] px-4 text-white/30 font-medium tracking-widest">OR</span>
                </div>
            </div>

            <div className="premium-card p-1">
                <div className="relative">
                    <textarea
                        className="w-full bg-transparent border-none focus:ring-0 p-6 text-white placeholder:text-white/20 resize-none h-32"
                        placeholder="Paste your plain text here to generate captions without audio..."
                        onChange={(e) => onTextSubmit(e.target.value)}
                    />
                    <div className="absolute bottom-4 right-4 text-white/20">
                        <Type size={20} />
                    </div>
                </div>
            </div>
        </div>
    );
}
