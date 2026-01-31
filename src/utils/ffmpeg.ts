import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import type { Caption, CaptionStyle } from '../types';

let ffmpeg: FFmpeg | null = null;

export const loadFFmpeg = async () => {
    if (ffmpeg) return ffmpeg;

    try {
        ffmpeg = new FFmpeg();

        // Use a more stable CDN and explicit versions
        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

        console.log("Loading FFmpeg core...");
        await ffmpeg.load({
            coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
            wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        console.log("FFmpeg core loaded!");

        // Load a font for drawtext from a stable mirror
        try {
            console.log("Loading font...");
            const fontURL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto-Regular.ttf';
            const fontData = await fetchFile(fontURL);
            await ffmpeg.writeFile('font.ttf', fontData);
            console.log("Font loaded!");
        } catch (fontErr) {
            console.warn("Font loading failed, captions might look basic:", fontErr);
        }

        return ffmpeg;
    } catch (err) {
        console.error("FFmpeg Load Critical Error:", err);
        throw err;
    }
};

export const renderVideoWithCaptions = async (
    inputFile: File,
    captions: Caption[],
    style: CaptionStyle,
    isGreenScreen: boolean,
    greenScreenColor: string,
    onProgress: (progress: number) => void
): Promise<string> => {
    const ff = await loadFFmpeg();

    ff.on('progress', ({ progress }) => {
        onProgress(progress * 100);
    });

    const inputName = 'input_file';
    const outputName = 'output_file.webm';

    console.log("Writing input file to FFmpeg FS...");
    await ff.writeFile(inputName, await fetchFile(inputFile));

    // Build the filter chain
    // WE ADD AUTO-SCALING TO 720P. Large high-res videos (4K/1080p) often CRASH wasm memory.
    // -2 tells FFmpeg to maintain aspect ratio and use a number divisible by 2.
    let vf = 'scale=-2:min(720\\,ih)';

    if (isGreenScreen) {
        const color = greenScreenColor.replace('#', '0x');
        vf += `,drawbox=t=fill:color=${color}`;
    }

    // Process a reasonable number of captions to prevent crash
    const exportCaptions = captions.slice(0, 100);
    exportCaptions.forEach((c) => {
        const escapedText = c.text
            .replace(/'/g, "\\'")
            .replace(/:/g, "\\:")
            .replace(/,/g, "\\,")
            .replace(/\[/g, "\\[")
            .replace(/\]/g, "\\]");

        const yPos = style.position === 'top' ? 'h*0.1' : style.position === 'center' ? '(h-text_h)/2' : 'h*0.8';
        const color = style.color.replace('#', '0x');

        vf += `,drawtext=fontfile=font.ttf:text='${escapedText}':fontcolor=${color}:fontsize=${style.fontSize}:x=(w-text_w)/2:y=${yPos}:enable='between(t,${c.start},${c.end})'`;
    });

    try {
        console.log("Executing FFmpeg render (720p Optimized)...");
        await ff.exec([
            '-i', inputName,
            '-vf', vf,
            '-c:v', 'libvpx', // Using VP8 for maximum compatibility in WASM
            '-b:v', '1.5M',
            '-crf', '10',
            '-c:a', 'libvorbis',
            outputName
        ]);
    } catch (err) {
        console.error("FFmpeg primary failed, trying simplest fallback:", err);
        await ff.exec([
            '-i', inputName,
            '-vf', vf,
            outputName
        ]);
    }

    console.log("Render complete, creating blob...");
    const data = await ff.readFile(outputName);
    const blob = new Blob([data as unknown as BlobPart], { type: 'video/webm' });
    return URL.createObjectURL(blob);
};

export const extractAudio = async (inputFile: File): Promise<string> => {
    const ff = await loadFFmpeg();
    const inputName = 'input_audio_src';
    const outputName = 'output_audio.mp3';

    await ff.writeFile(inputName, await fetchFile(inputFile));
    await ff.exec(['-i', inputName, '-vn', '-ab', '128k', '-ar', '44100', '-y', outputName]);

    const data = await ff.readFile(outputName);
    const blob = new Blob([data as unknown as BlobPart], { type: 'audio/mp3' });
    return URL.createObjectURL(blob);
}
