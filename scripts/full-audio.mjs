// Decode first so each sentence's MP3 encoder delay is removed from the timeline.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const data = JSON.parse(
  readFileSync("dictation-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const timelines = {};
for (const { id, lines } of data) {
  const dir = "public/dictation/" + id;
  let size = 0;
  const times = (timelines[id] = []);
  const pcm = lines.map((_, i) => {
    times.push(size / 48000);
    const audio = execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-nostdin",
        "-i",
        dir + "/" + i + ".mp3",
        "-ac",
        "1",
        "-ar",
        "24000",
        "-f",
        "s16le",
        "pipe:1",
      ],
      { windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
    );
    size += audio.length;
    return audio;
  });
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "s16le",
      "-ar",
      "24000",
      "-ac",
      "1",
      "-i",
      "pipe:0",
      "-c:a",
      "libmp3lame",
      "-b:a",
      "64k",
      dir + "/full.mp3",
    ],
    { windowsHide: true, input: Buffer.concat(pcm) },
  );
}
writeFileSync(
  "dictation-timing.json",
  JSON.stringify(timelines, null, 2) + "\n",
);
console.log("Built " + data.length + " full tracks.");
