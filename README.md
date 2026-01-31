# GreenScreen Captions 🎬

A professional-grade web application for generating and styling video captions with green screen removal support. Inspired by "Blink by Vozo".

## Features

- 🟢 **Green Screen Removal**: Automatically key out green backgrounds (#00FF00) from videos.
- 🎙️ **Smart Transcription**: Generate captions from audio or video files (currently using a simulation, easily switchable to Whisper API).
- ✍️ **Text-to-Video**: Input plain text to generate timed captions.
- 🎨 **Premium Styling**:
  - Fonts: Customizable sizes and families.
  - Colors: Text, background, and stroke customization.
  - Positioning: Top, Center, or Bottom with adjustable margins.
  - Effects: Shadow, Glow (Neon), and dynamic animations.
- ✨ **Animations**: Pop-in, Typewriter, Fade, and Slide-up effects for captions.
- 📱 **Real-time Preview**: See exactly how your video will look with live overlays.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (Lightning fast build tool)
- **Tailwind CSS v4** (Modern styling)
- **Framer Motion** (Buttery smooth animations)
- **FFmpeg.wasm** (In-browser video processing)
- **Lucide React** (Beautiful iconography)

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Run in development**:
   ```bash
   npm run dev
   ```
3. **Build for production**:
   ```bash
   npm run build
   ```

## Note on Video Processing

For **FFmpeg.wasm** to work, the browser requires **SharedArrayBuffer** support, which needs specific security headers:
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

These are pre-configured in `vite.config.ts`.
