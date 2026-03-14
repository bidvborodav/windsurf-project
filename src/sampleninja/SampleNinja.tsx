import { useState, useCallback, useRef, useEffect } from "react";

const API_URL = "https://api.anthropic.com/v1/messages";
const C = {
  bg: "#080808", surface: "#0F0F0F", border: "#1C1C1C",
  text: "#D8D8CC", muted: "#484844", accent: "#E8393A",
  accentDim: "#6B1B1B", amber: "#C8891A", green: "#28A869",
  mono: "'Courier New', 'Menlo', monospace",
};

function parseSilenceRegions(logLines: string[]) {
  const starts: number[] = [], ends: number[] = [];
  for (const line of logLines) {
    const s = line.match(/silence_start:\s*([\d.]+)/);
    const e = line.match(/silence_end:\s*([\d.]+)/);
    if (s) starts.push(parseFloat(s[1]));
    if (e) ends.push(parseFloat(e[1]));
  }
  const regions: { start: number; duration: number }[] = [];
  if (starts.length > 0 && starts[0] > 0.05) regions.push({ start: 0, duration: starts[0] });
  for (let i = 0; i < ends.length; i++) {
    const start = ends[i];
    const end = starts[i + 1] ?? start + 30;
    if (end - start > 0.03) regions.push({ start, duration: end - start });
  }
  return regions;
}

function getTotalDuration(logLines: string[]) {
  for (const line of logLines) {
    const m = line.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
    if (m) return +m[1] * 3600 + +m[2] * 60 + parseFloat(m[3]);
  }
  return null;
}

interface SampleMeta {
  index: number;
  start_sec: string;
  duration_sec: string;
}

interface NameResult {
  index: number;
  name: string;
}

interface Sample {
  index: number;
  blob: Blob;
  url: string;
  start: string;
  duration: string;
  name: string;
  filename: string;
}

async function nameSamplePack(samples: Sample[], sourceFilename: string): Promise<NameResult[]> {
  const meta: SampleMeta[] = samples.map((s, i) => ({
    index: i,
    start_sec: parseFloat(s.start).toFixed(3),
    duration_sec: parseFloat(s.duration).toFixed(3),
  }));
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `You are SampleNinja — expert at naming audio samples for hardware samplers like the EP-133 K.O. II.
Given sample metadata and a source filename, assign each sample a vivid, evocative name.

NAMING STYLES — choose the style (or mix) that fits the source vibe:
- EP-133 style: GRVL_HIT, BRKN_SN3, KRNK_04, VOID_TAP
- Japanese romaji: KIRI_01, MIZU_HIT, YAMI_02, SHIRO_KK

RULES:
- Max 10 chars, uppercase, underscores OK, no spaces
- Each name must be unique
- Short hits → percussive names. Long tails → texture names.
- Return ONLY raw JSON array. No markdown, no preamble.
- Format: [{"index":0,"name":"KIRI_HIT"},...]`,
      messages: [{ role: "user", content: `Source file: "${sourceFilename}"\nSamples: ${samples.length}\n\n${JSON.stringify(meta)}` }],
    }),
  });
  const data = await res.json();
  const text = data.content?.[0]?.text ?? "[]";
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

export default function SampleNinja() {
  const [phase, setPhase] = useState("loading");
  const [logs, setLogs] = useState(["// SAMPLENINJA INITIALIZING"]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const ffmpegRef = useRef<any>(null);
  const silenceLogsRef = useRef<string[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const log = useCallback((msg: string) => {
    setLogs((p) => [...p.slice(-80), msg]);
    setTimeout(() => {
      if (logContainerRef.current)
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }, 10);
  }, []);

  useEffect(() => { initFFmpeg(); }, []);

  const initFFmpeg = async () => {
    try {
      log("// LOADING FFMPEG.WASM...");
      const { FFmpeg } = await import("https://esm.sh/@ffmpeg/ffmpeg@0.12.10" as any);
      const { toBlobURL } = await import("https://esm.sh/@ffmpeg/util@0.12.1" as any);
      const ffmpeg = new FFmpeg();
      ffmpeg.on("log", ({ message }: { message: string }) => { silenceLogsRef.current.push(message); });
      ffmpeg.on("progress", ({ progress: p }: { progress: number }) => setProgress(Math.round(p * 100)));
      const base = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
      await ffmpeg.load({
        coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, "application/wasm"),
      });
      ffmpegRef.current = ffmpeg;
      log("// FFMPEG READY ✓");
      setPhase("ready");
    } catch (e: any) {
      log(`// FATAL: ${e.message}`);
      setPhase("error");
    }
  };

  const processFile = useCallback(async (file: File) => {
    if (phase !== "ready") return;
    const ffmpeg = ffmpegRef.current;
    try {
      setPhase("processing");
      setSamples([]);
      setZipUrl(null);
      silenceLogsRef.current = [];
      setProgress(0);

      const { fetchFile } = await import("https://esm.sh/@ffmpeg/util@0.12.1" as any);

      log(`// INPUT: ${file.name} (${(file.size / 1048576).toFixed(1)}MB)`);
      setProgressLabel("READING");
      await ffmpeg.writeFile("input", await fetchFile(file));

      setProgressLabel("CONVERTING → WAV 44.1K MONO");
      log("// CONVERT → WAV 44.1KHZ MONO");
      silenceLogsRef.current = [];
      await ffmpeg.exec(["-i", "input", "-ar", "44100", "-ac", "1", "-y", "audio.wav"]);
      log("// CONVERSION OK ✓");

      setProgressLabel("ANALYZING TRANSIENTS");
      log("// SILENCE DETECT noise=-35dB d=0.05s");
      silenceLogsRef.current = [];
      try {
        await ffmpeg.exec(["-i", "audio.wav", "-af", "silencedetect=noise=-35dB:d=0.05", "-f", "null", "-"]);
      } catch (_) {}

      const capturedLogs = [...silenceLogsRef.current];
      let regions = parseSilenceRegions(capturedLogs);
      log(`// FOUND ${regions.length} REGIONS`);

      if (regions.length === 0) {
        log("// NO SILENCES — CHUNK MODE 0.5s");
        const totalDur = getTotalDuration(capturedLogs) ?? 8;
        regions = Array.from(
          { length: Math.floor(Math.min(totalDur, 12) / 0.5) },
          (_, i) => ({ start: i * 0.5, duration: 0.5 })
        );
      }

      setProgressLabel("SLICING");
      const extracted: Sample[] = [];
      const MAX = 24;

      for (let i = 0; i < Math.min(regions.length, MAX); i++) {
        const { start, duration } = regions[i];
        if (duration < 0.03) continue;
        const capDur = Math.min(duration, 4.0);
        const fname = `s_${String(i).padStart(2, "0")}.wav`;
        setProgress(Math.round((i / Math.min(regions.length, MAX)) * 75));

        await ffmpeg.exec([
          "-i", "audio.wav", "-ss", String(start), "-t", String(capDur),
          "-ar", "44100", "-ac", "1", "-y", fname
        ]);

        const data = await ffmpeg.readFile(fname);
        const blob = new Blob([data.buffer], { type: "audio/wav" });
        extracted.push({
          index: i, blob, url: URL.createObjectURL(blob),
          start: start.toFixed(3), duration: capDur.toFixed(3),
          name: `S_${String(i + 1).padStart(2, "0")}`,
          filename: `S_${String(i + 1).padStart(2, "0")}.wav`,
        });
        log(`// SLICE ${String(i + 1).padStart(2, "0")}  ${start.toFixed(2)}s → ${(start + capDur).toFixed(2)}s  (${capDur.toFixed(2)}s)`);
      }

      setSamples(extracted);
      log(`// ${extracted.length} SAMPLES SLICED`);

      setPhase("naming");
      setProgressLabel("CLAUDE NAMING...");
      setProgress(85);
      log("// SENDING TO CLAUDE AI...");

      try {
        const names = await nameSamplePack(extracted, file.name);
        const named = extracted.map((s) => {
          const n = names.find((x) => x.index === s.index);
          const name = n?.name ?? s.name;
          return { ...s, name, filename: `${name}.wav` };
        });
        setSamples(named);
        log(`// NAMED ✓  ${named.map((s) => s.name).join(" · ")}`);
        setProgress(90);

        setProgressLabel("PACKAGING ZIP");
        log("// BUILDING ZIP...");
        const JSZip = (await import("https://esm.sh/jszip@3.10.1" as any)).default;
        const zip = new JSZip();
        const folder = zip.folder("SampleNinja");
        for (const s of named) {
          folder.file(s.filename, await s.blob.arrayBuffer());
        }
        folder.file("manifest.json", JSON.stringify(
          named.map((s) => ({ name: s.name, file: s.filename, start_sec: s.start, dur_sec: s.duration })),
          null, 2
        ));
        const zipBlob = await zip.generateAsync({ type: "blob" });
        setZipUrl(URL.createObjectURL(zipBlob));
        setProgress(100);
        log("// SURGERY COMPLETE ✓");
        setPhase("done");
      } catch (e: any) {
        log(`// NAMING ERROR: ${e.message}`);
        setProgress(100);
        setPhase("done");
      }
    } catch (e: any) {
      log(`// ERROR: ${e.message}`);
      setPhase("ready");
    }
  }, [phase, log]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) processFile(f);
  }, [processFile]);

  const playSample = useCallback((s: Sample) => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (playing === s.index) { setPlaying(null); return; }
    const a = new Audio(s.url);
    a.onended = () => setPlaying(null);
    a.play();
    audioRef.current = a;
    setPlaying(s.index);
  }, [playing]);

  const reset = () => {
    if (audioRef.current) audioRef.current.pause();
    setSamples([]); setZipUrl(null); setPhase("ready");
    setProgress(0); setPlaying(null);
    setLogs(["// SAMPLENINJA READY"]);
  };

  const isWorking = ["processing", "naming"].includes(phase);
  const statusColor = phase === "loading" ? C.amber : phase === "error" ? C.accent : isWorking ? C.amber : C.green;

  return (
    <div style={{
      background: C.bg, minHeight: "100vh", color: C.text,
      fontFamily: C.mono, padding: "20px", boxSizing: "border-box",
      display: "flex", flexDirection: "column", gap: "14px", fontSize: "12px",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", borderBottom: `1px solid ${C.border}`, paddingBottom: "12px" }}>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: "20px", fontWeight: "bold", letterSpacing: "0.12em", color: C.accent }}>SAMPLE</span>
          <span style={{ fontSize: "20px", fontWeight: "bold", letterSpacing: "0.12em" }}>NINJA</span>
          <span style={{ marginLeft: "16px", fontSize: "9px", color: C.muted, letterSpacing: "0.2em" }}>
            FFmpeg.wasm · Claude AI · EP-133 ready · zero server
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: "7px", height: "7px", borderRadius: "50%", background: statusColor,
            boxShadow: `0 0 8px ${statusColor}88`,
          }} />
          <span style={{ fontSize: "9px", letterSpacing: "0.25em", color: C.muted }}>{phase.toUpperCase()}</span>
        </div>
      </div>

      {/* Drop Zone */}
      {(phase === "ready" || isWorking) && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => phase === "ready" && document.getElementById("_snFile")!.click()}
          style={{
            border: `1px ${dragOver ? "solid" : "dashed"} ${isWorking ? C.accentDim : dragOver ? C.accent : C.border}`,
            borderRadius: "2px", padding: "32px 20px", textAlign: "center",
            cursor: phase === "ready" ? "pointer" : "default",
            background: dragOver ? `${C.accent}0A` : "transparent",
            transition: "all 0.15s",
          }}
        >
          <input id="_snFile" type="file" accept="audio/*,video/*" style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])} />
          {isWorking ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "10px", letterSpacing: "0.35em", color: C.accent }}>{progressLabel}</div>
              <div style={{ width: "300px", height: "1px", background: C.border, position: "relative" }}>
                <div style={{
                  position: "absolute", left: 0, top: 0, height: "1px",
                  width: `${progress}%`, background: C.accent,
                  transition: "width 0.4s ease", boxShadow: `0 0 6px ${C.accent}`,
                }} />
              </div>
              <div style={{ fontSize: "9px", color: C.muted, letterSpacing: "0.2em" }}>{progress}%</div>
            </div>
          ) : (
            <>
              <div style={{ fontSize: "28px", marginBottom: "10px", opacity: 0.4 }}>↓</div>
              <div style={{ fontSize: "11px", letterSpacing: "0.35em", color: C.muted }}>DROP AUDIO / VIDEO</div>
              <div style={{ fontSize: "9px", color: C.accentDim, marginTop: "6px", letterSpacing: "0.2em" }}>
                wav · mp3 · flac · mp4 · m4a · ogg · aiff
              </div>
            </>
          )}
        </div>
      )}

      {phase === "loading" && (
        <div style={{ padding: "48px", textAlign: "center", color: C.muted, letterSpacing: "0.3em", fontSize: "10px" }}>
          LOADING FFMPEG.WASM...
        </div>
      )}
      {phase === "error" && (
        <div style={{ padding: "24px", textAlign: "center", color: C.accent, letterSpacing: "0.2em", fontSize: "10px", border: `1px solid ${C.accentDim}`, borderRadius: "2px" }}>
          FATAL ERROR — CHECK CONSOLE
        </div>
      )}

      {/* Sample Grid */}
      {samples.length > 0 && (
        <div>
          <div style={{ fontSize: "9px", color: C.muted, letterSpacing: "0.3em", marginBottom: "10px" }}>
            SAMPLES [{String(samples.length).padStart(2, "0")}]
            {phase === "naming" && <span style={{ color: C.amber }}> · NAMING...</span>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "5px" }}>
            {samples.map((s) => {
              const isPlay = playing === s.index;
              return (
                <div key={s.index} onClick={() => playSample(s)} style={{
                  background: isPlay ? `${C.accent}18` : C.surface,
                  border: `1px solid ${isPlay ? C.accent : C.border}`,
                  borderRadius: "2px", padding: "10px 12px",
                  cursor: "pointer", transition: "all 0.1s", userSelect: "none",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "8px", color: isPlay ? C.accent : C.accentDim }}>{String(s.index + 1).padStart(2, "0")}</span>
                    <span style={{ fontSize: "9px", color: isPlay ? C.accent : C.muted }}>{isPlay ? "▶" : "·"}</span>
                  </div>
                  <div style={{
                    fontSize: "10px", fontWeight: "bold", letterSpacing: "0.08em",
                    color: isPlay ? C.accent : C.text, marginBottom: "5px",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>{s.name}</div>
                  <div style={{ fontSize: "8px", color: C.muted }}>{parseFloat(s.duration).toFixed(2)}s</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      {phase === "done" && (
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          {zipUrl && (
            <a href={zipUrl} download="SampleNinja.zip" style={{
              padding: "10px 22px", background: C.accent, color: "#fff",
              textDecoration: "none", fontSize: "10px", letterSpacing: "0.3em",
              fontFamily: C.mono, borderRadius: "1px",
            }}>↓ DOWNLOAD ZIP</a>
          )}
          <span style={{ fontSize: "9px", color: C.muted }}>
            {samples.length} samples · WAV 44.1k mono · EP-133 ready
          </span>
          <button onClick={reset} style={{
            marginLeft: "auto", background: "transparent",
            border: `1px solid ${C.border}`, color: C.muted,
            fontSize: "9px", letterSpacing: "0.25em", padding: "10px 16px",
            cursor: "pointer", fontFamily: C.mono,
          }}>RESET</button>
        </div>
      )}

      {/* Log Console */}
      <div ref={logContainerRef} style={{
        background: "#040404", border: `1px solid ${C.border}`,
        borderRadius: "2px", padding: "10px 12px",
        height: "120px", overflowY: "auto",
        fontSize: "9px", lineHeight: "2", color: C.muted, letterSpacing: "0.04em",
      }}>
        {logs.map((l, i) => (
          <div key={i} style={{
            color: l.includes("FATAL") || l.includes("ERROR") ? C.accent
              : l.includes("✓") || l.includes("READY") || l.includes("OK") ? C.green
              : l.includes("NAMED") ? C.amber
              : C.muted,
          }}>{l}</div>
        ))}
      </div>

      <div style={{ fontSize: "8px", color: C.accentDim, letterSpacing: "0.2em", textAlign: "right" }}>
        SAMPLENINJA · FFMPEG.WASM + CLAUDE AI · ZERO SERVER · ALL CLIENT
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#040404}
        ::-webkit-scrollbar-thumb{background:${C.border}}
      `}</style>
    </div>
  );
}
