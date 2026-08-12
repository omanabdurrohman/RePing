import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface ProjectAudioItem {
  id: string;
  name: string;
  url: string;
  type: string;
}

const SUPPORTED_EXTENSIONS = [".mp3", ".wav", ".m4a", ".aac", ".ogg", ".webm"];

const MIME_MAP: { [ext: string]: string } = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".webm": "audio/webm",
};

export async function GET() {
  try {
    const customDir = path.join(process.cwd(), "public", "sounds", "custom");

    if (!fs.existsSync(customDir)) {
      fs.mkdirSync(customDir, { recursive: true });
    }

    const files = fs.readdirSync(customDir);
    const audioFiles: ProjectAudioItem[] = [];

    files.forEach((file) => {
      const ext = path.extname(file).toLowerCase();
      if (SUPPORTED_EXTENSIONS.includes(ext)) {
        const id = `project-audio-${file.replace(/[^a-zA-Z0-9-]/g, "-")}`;
        audioFiles.push({
          id,
          name: file,
          url: `/sounds/custom/${encodeURIComponent(file)}`,
          type: MIME_MAP[ext] || "audio/mpeg",
        });
      }
    });

    return NextResponse.json(audioFiles);
  } catch (error: any) {
    console.error("Error scanning public/sounds/custom:", error);
    return NextResponse.json([], { status: 500 });
  }
}
