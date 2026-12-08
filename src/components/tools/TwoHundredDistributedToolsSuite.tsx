import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Download, Copy, Check, RefreshCw, Upload, Play, Settings2,
  AlertCircle, Sparkles, Volume2, Image as ImageIcon, FileText
} from 'lucide-react';
import { ToolItem } from '../../types';
import { getPdfToolConfig, runTwoHundredPdfTool } from './suites/twoHundredPdfEngine';
import { renderTwoHundredImageTool, ImageRenderOutput } from './suites/twoHundredImageEngine';
import { getTextDevDefaults, runTwoHundredTextOrDevTool, playMorseAudio } from './suites/twoHundredTextAndDevEngine';
import { getCalcConvConfig } from './suites/twoHundredCalcConvEngine';
import { getSecSeoSocAiDefaults, runSecSeoSocAiTool } from './suites/twoHundredSecSeoSocAiEngine';

interface SuiteProps {
  tool: ToolItem;
  onSuccess: (summary: string) => void;
}

const SAMPLE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="55%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>' +
      '<rect width="640" height="420" fill="url(#bg)"/>' +
      '<circle cx="210" cy="180" r="95" fill="#ffffff" opacity="0.22"/>' +
      '<circle cx="440" cy="230" r="70" fill="#fde047" opacity="0.28"/>' +
      '<text x="320" y="340" font-family="sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle">ToolStack Studio Canvas</text>' +
      '</svg>'
  );

export const TwoHundredDistributedToolsSuite: React.FC<SuiteProps> = ({ tool, onSuccess }) => {
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Shared state reset whenever tool changes
  const [textInput, setTextInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [optionA, setOptionA] = useState('default');
  const [numA, setNumA] = useState(0);
  const [numB, setNumB] = useState(0);
  const [numC, setNumC] = useState(0);
  const [numD, setNumD] = useState(0);

  // PDF state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('output.pdf');

  // Image state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [secondaryImgSrc, setSecondaryImgSrc] = useState<string | null>(null);
  const [imgIntensity, setImgIntensity] = useState(60);
  const [imgMode, setImgMode] = useState('teal-orange');
  const [splitPercent, setSplitPercent] = useState(50);
  const [dpiTarget, setDpiTarget] = useState(300);
  const [imgOutput, setImgOutput] = useState<ImageRenderOutput | null>(null);

  // Text/Dev/Security/SEO/Social/AI outputs
  const [resultText, setResultText] = useState('');
  const [morsePlayable, setMorsePlayable] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');

  useEffect(() => {
    setErrorMsg(null);
    setResultText('');
    setAiResult('');
    setMorsePlayable(null);
    setPdfFile(null);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);

    if (tool.category === 'pdf') {
      const cfg = getPdfToolConfig(tool.id);
      setTextInput(cfg.defaultText);
      setOptionA(cfg.defaultOption);
      setNumA(1);
    } else if (tool.category === 'text' || tool.category === 'developer') {
      const cfg = getTextDevDefaults(tool.id);
      setTextInput(cfg.defaultText);
      setSecondaryInput(cfg.defaultSecondary || '');
      setOptionA(cfg.defaultOption || 'default');
    } else if (tool.category === 'calculator' || tool.category === 'converter') {
      const cfg = getCalcConvConfig(tool.id);
      setNumA(cfg.fields[0]?.defaultVal ?? 0);
      setNumB(cfg.fields[1]?.defaultVal ?? 0);
      setNumC(cfg.fields[2]?.defaultVal ?? 0);
      setNumD(cfg.fields[3]?.defaultVal ?? 0);
    } else if (
      tool.category === 'security' ||
      tool.category === 'seo' ||
      tool.category === 'social' ||
      tool.category === 'ai'
    ) {
      const cfg = getSecSeoSocAiDefaults(tool.id);
      setTextInput(cfg.defaultText);
      setSecondaryInput(cfg.defaultSecondary || '');
      setOptionA(cfg.defaultOption || 'default');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.id, tool.category]);

  // Image canvas effect
  useEffect(() => {
    if (tool.category !== 'image') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const primaryImg = new Image();
    primaryImg.crossOrigin = 'anonymous';
    primaryImg.src = imgSrc || SAMPLE_SVG;

    let secondaryImg: HTMLImageElement | null = null;
    const runRender = () => {
      const info = renderTwoHundredImageTool({
        toolId: tool.id,
        canvas,
        primaryImg,
        secondaryImg,
        intensity: imgIntensity,
        mode: imgMode,
        splitPercent,
        dpiTarget,
      });
      setImgOutput(info);
    };

    primaryImg.onload = () => {
      if (secondaryImgSrc) {
        const sImg = new Image();
        sImg.crossOrigin = 'anonymous';
        sImg.src = secondaryImgSrc;
        sImg.onload = () => {
          secondaryImg = sImg;
          runRender();
        };
      } else {
        runRender();
      }
    };
  }, [tool.id, tool.category, imgSrc, secondaryImgSrc, imgIntensity, imgMode, splitPercent, dpiTarget]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onSuccess('Copied output to clipboard');
  };

  // Live reactive computation for calculator & converter
  const calcConvOutput = useMemo(() => {
    if (tool.category !== 'calculator' && tool.category !== 'converter') return null;
    const cfg = getCalcConvConfig(tool.id);
    return {
      cfg,
      computed: cfg.compute({ a: numA, b: numB, c: numC, d: numD }),
    };
  }, [tool.id, tool.category, numA, numB, numC, numD]);

  const handleRunPdf = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      const res = await runTwoHundredPdfTool({
        toolId: tool.id,
        toolName: tool.name,
        file: pdfFile,
        textInput,
        numInput1: numA,
        optionA,
      });
      setResultText(res.reportText);
      if (res.blob && res.fileName) {
        setDownloadUrl(URL.createObjectURL(res.blob));
        setDownloadName(res.fileName);
      } else {
        setDownloadUrl(null);
      }
      onSuccess(`Completed ${tool.name}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'PDF processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunTextSecSeoSocAi = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    setMorsePlayable(null);
    try {
      if (tool.category === 'text' || tool.category === 'developer') {
        const res = runTwoHundredTextOrDevTool({
          toolId: tool.id,
          textInput,
          secondaryInput,
          optionA,
        });
        setResultText(res.output);
        if (res.morsePlayable) setMorsePlayable(res.morsePlayable);
      } else {
        const res = await runSecSeoSocAiTool({
          toolId: tool.id,
          toolName: tool.name,
          textInput,
          secondaryInput,
          optionA,
        });
        setResultText(res.output);
      }
      onSuccess(`Executed ${tool.name}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to process input.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunGeminiAi = async () => {
    setAiLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ai-tool',
          toolName: tool.name,
          prompt: `Tool: ${tool.name}\nInput A: ${textInput}\n${secondaryInput ? `Input B: ${secondaryInput}\n` : ''}\nProvide a direct, practical, production-ready result.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Gemini AI request failed (HTTP ${res.status})`);
      setAiResult(data.result || '');
      onSuccess(`Generated AI output with ${tool.name}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to reach Gemini AI service.');
    } finally {
      setAiLoading(false);
    }
  };

  const pdfCfg = tool.category === 'pdf' ? getPdfToolConfig(tool.id) : null;
  const textDevCfg = tool.category === 'text' || tool.category === 'developer' ? getTextDevDefaults(tool.id) : null;
  const secSeoCfg =
    tool.category === 'security' || tool.category === 'seo' || tool.category === 'social' || tool.category === 'ai'
      ? getSecSeoSocAiDefaults(tool.id)
      : null;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Settings2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {tool.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tool.category === 'ai'
                  ? 'Local calculators + live Gemini AI backend execution'
                  : '100% browser-side computation with zero file uploads'}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {tool.category === 'ai' ? 'AI Assisted' : 'Client-Side'}
          </span>
        </div>

        {/* 1. PDF WORKSPACE */}
        {tool.category === 'pdf' && pdfCfg && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-5 text-center hover:border-indigo-500 transition-colors">
              <input
                type="file"
                accept=".pdf,application/pdf"
                id="two-hundred-pdf-upload"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setPdfFile(f);
                  setErrorMsg(null);
                  setDownloadUrl(null);
                }}
              />
              <label htmlFor="two-hundred-pdf-upload" className="cursor-pointer flex flex-col items-center gap-2 min-h-[44px]">
                <FileText className="w-7 h-7 text-rose-500" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {pdfFile ? pdfFile.name : 'Select PDF File'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {pdfFile
                    ? `${(pdfFile.size / 1024).toFixed(1)} KB ready`
                    : pdfCfg.requiresUpload
                    ? 'Required: Upload a PDF to inspect or transform'
                    : 'Optional: Upload an existing PDF or generate a new PDF below'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  {pdfCfg.primaryLabel}
                </label>
                <textarea
                  rows={2}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-3">
                {pdfCfg.options && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                      Mode / Format Option
                    </label>
                    <select
                      value={optionA}
                      onChange={(e) => setOptionA(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                    >
                      {pdfCfg.options.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {tool.id === 'pdf-litigation-bates-stamper' && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                      Starting Number
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={numA}
                      onChange={(e) => setNumA(Number(e.target.value))}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunPdf}
              disabled={isProcessing}
              className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>{isProcessing ? 'Processing PDF...' : `Run ${tool.name}`}</span>
            </button>
          </div>
        )}

        {/* 2. IMAGE WORKSPACE */}
        {tool.category === 'image' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <label className="min-h-[44px] px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-700">
                <Upload className="w-4 h-4" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setImgSrc(URL.createObjectURL(f));
                  }}
                />
              </label>

              {tool.id === 'image-diff-visual-comparison-slider' && (
                <label className="min-h-[44px] px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-700">
                  <ImageIcon className="w-4 h-4" />
                  <span>Upload Comparison Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setSecondaryImgSrc(URL.createObjectURL(f));
                    }}
                  />
                </label>
              )}

              <button
                type="button"
                onClick={() => {
                  const canvas = canvasRef.current;
                  if (!canvas) return;
                  const a = document.createElement('a');
                  a.download = `${tool.slug || tool.id}.png`;
                  a.href = canvas.toDataURL('image/png');
                  a.click();
                  onSuccess(`Downloaded PNG from ${tool.name}`);
                }}
                className="min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {tool.id === 'image-diff-visual-comparison-slider' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Split Divider Position: {splitPercent}%
                  </label>
                  <input type="range" min={5} max={95} value={splitPercent} onChange={(e) => setSplitPercent(Number(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              ) : tool.id === 'image-dpi-print-dimension-calculator' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Target Print DPI
                  </label>
                  <input type="number" min={72} max={1200} value={dpiTarget} onChange={(e) => setDpiTarget(Number(e.target.value))} className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white tabular-nums" />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Effect Strength / Parameter: {imgIntensity}%
                  </label>
                  <input type="range" min={0} max={100} value={imgIntensity} onChange={(e) => setImgIntensity(Number(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              )}

              {tool.id === 'image-lut-cube-color-grading' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Color Grade LUT Preset</label>
                  <select value={imgMode} onChange={(e) => setImgMode(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white">
                    <option value="teal-orange">Cinematic Teal & Orange</option>
                    <option value="fuji-vivid">Vivid Landscape Film</option>
                    <option value="bw-silver">Monochrome Silver Contrast</option>
                  </select>
                </div>
              )}
            </div>

            <div className="bg-slate-950 rounded-2xl p-3 flex justify-center overflow-hidden border border-slate-800">
              <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg" />
            </div>

            {imgOutput?.infoText && (
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{imgOutput.infoText}</p>
            )}

            {imgOutput?.palette && (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {imgOutput.palette.map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => copyToClipboard(c.hex)}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-left hover:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <div className="w-full h-8 rounded-lg mb-2 border border-black/10" style={{ backgroundColor: c.hex }} />
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">{c.hex}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{c.nearestName}</div>
                  </button>
                ))}
              </div>
            )}

            {imgOutput?.dpiSummary && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Print Size (Inches)</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{imgOutput.dpiSummary.printWIn}" × {imgOutput.dpiSummary.printHIn}"</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Print Size (cm)</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{imgOutput.dpiSummary.printWCm} × {imgOutput.dpiSummary.printHCm} cm</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Resolution</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{imgOutput.dpiSummary.megapixels} MP</div>
                </div>
              </div>
            )}

            {imgOutput?.asciiText && (
              <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[10px] leading-tight overflow-x-auto border border-slate-800">
                {imgOutput.asciiText}
              </pre>
            )}
          </div>
        )}

        {/* 3. CALCULATOR & CONVERTER WORKSPACE */}
        {(tool.category === 'calculator' || tool.category === 'converter') && calcConvOutput && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {calcConvOutput.cfg.fields.map((field) => {
                const value = field.key === 'a' ? numA : field.key === 'b' ? numB : field.key === 'c' ? numC : numD;
                const setter = field.key === 'a' ? setNumA : field.key === 'b' ? setNumB : field.key === 'c' ? setNumC : setNumD;
                return (
                  <div key={field.key}>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      step={field.step || 'any'}
                      value={value}
                      onChange={(e) => setter(Number(e.target.value))}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  {calcConvOutput.computed.headlineLabel}
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {calcConvOutput.computed.headlineValue}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                {calcConvOutput.computed.metrics.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{m.label}</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{calcConvOutput.computed.notes}</p>
            </div>
          </div>
        )}

        {/* 4. TEXT, DEVELOPER, SECURITY, SEO, SOCIAL, AI WORKSPACE */}
        {(textDevCfg || secSeoCfg) && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                {textDevCfg ? textDevCfg.textLabel : secSeoCfg!.primaryLabel}
              </label>
              <textarea
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {(textDevCfg?.secondaryLabel || secSeoCfg?.secondaryLabel) && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {textDevCfg?.secondaryLabel || secSeoCfg?.secondaryLabel}
                </label>
                <input
                  type="text"
                  value={secondaryInput}
                  onChange={(e) => setSecondaryInput(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {(textDevCfg?.options || secSeoCfg?.options) && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {textDevCfg?.optionLabel || secSeoCfg?.optionLabel || 'Mode'}
                </label>
                <select
                  value={optionA}
                  onChange={(e) => setOptionA(e.target.value)}
                  className="w-full sm:w-72 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                >
                  {(textDevCfg?.options || secSeoCfg?.options || []).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleRunTextSecSeoSocAi}
                disabled={isProcessing}
                className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Run {tool.name}</span>
              </button>

              {tool.category === 'ai' && (
                <button
                  type="button"
                  onClick={handleRunGeminiAi}
                  disabled={aiLoading}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{aiLoading ? 'Running Gemini AI...' : 'Run Live with Gemini AI'}</span>
                </button>
              )}

              {morsePlayable && (
                <button
                  type="button"
                  onClick={() => playMorseAudio(morsePlayable)}
                  className="min-h-[44px] px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Play Morse Tone</span>
                </button>
              )}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Output Box */}
      {resultText && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Processed Output</h3>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(resultText)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed border border-slate-200 dark:border-slate-800">
            {resultText}
          </pre>
        </div>
      )}

      {/* Live Gemini AI Response Box */}
      {aiResult && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Gemini AI Live Output</h3>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(aiResult)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {aiResult}
          </pre>
        </div>
      )}

      {/* Download Box */}
      {downloadUrl && (
        <div className="p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-emerald-950 dark:text-emerald-200 text-sm">PDF File Ready</div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400">{downloadName}</div>
            </div>
          </div>
          <a
            href={downloadUrl}
            download={downloadName}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Output</span>
          </a>
        </div>
      )}
    </div>
  );
};
