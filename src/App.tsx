import { BellRing, Download, RefreshCw, Sparkles, Wand2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import AnchorEditor from './components/AnchorEditor';
import ConfigPanel from './components/ConfigPanel';
import OutputPanel from './components/OutputPanel';
import ShotCard from './components/ShotCard';
import { DEFAULT_ANCHORS, DEFAULT_SHOTS } from './constants';
import { DEFAULT_GRID_ASPECT_RATIO_CONFIG, usePersistentConfig } from './hooks/usePersistentConfig';
import { buildLocalJson, generateWithModel } from './lib/prompt';
import systemPromptTemplate from './systemPrompt';
import type { ShotFormValue, StoryboardJsonOutput, VisualAnchors } from './types';

function formatJson(value: StoryboardJsonOutput): string {
  return JSON.stringify(value, null, 2);
}

function hasEmptyShots(shots: ShotFormValue[]): boolean {
  return shots.some((shot) => !shot.camera.trim() || !shot.movement.trim() || !shot.content.trim() || !shot.lighting.trim());
}

function buildConsistencyWarnings(anchors: VisualAnchors, shots: ShotFormValue[]): string[] {
  const warnings: string[] = [];
  if (!anchors.character1.trim()) warnings.push('Character_1 为空，跨镜头主角一致性会下降。');
  if (!anchors.setting.trim()) warnings.push('Setting 为空，环境统一性可能不足。');
  const mentionHairpin = shots.some((shot) => shot.content.includes('步摇') || shot.content.toLowerCase().includes('hairpin'));
  if (mentionHairpin && !anchors.keyProps.toLowerCase().includes('hairpin')) {
    warnings.push('分镜提到步摇，但 Key_Props 未明确写入 hairpin。');
  }
  return warnings;
}

export default function App() {
  const [shots, setShots] = useState<ShotFormValue[]>(DEFAULT_SHOTS);
  const [anchors, setAnchors] = useState<VisualAnchors>(DEFAULT_ANCHORS);
  const [output, setOutput] = useState<string>(
    formatJson(buildLocalJson(DEFAULT_SHOTS, DEFAULT_ANCHORS, DEFAULT_GRID_ASPECT_RATIO_CONFIG))
  );
  const { config, gridAspectRatioConfig, updateConfigField, updateGridAspectRatioConfig, resetConfig } =
    usePersistentConfig();
  const [systemPrompt, setSystemPrompt] = useState(systemPromptTemplate);
  const [useApi, setUseApi] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const warnings = useMemo(() => buildConsistencyWarnings(anchors, shots), [anchors, shots]);
  const effectiveWarnings = useMemo(() => (useApi ? [] : warnings), [useApi, warnings]);

  useEffect(() => {
    if (!toastMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setToastMessage('');
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const updateShot = (index: number, nextShot: ShotFormValue) => {
    setShots((current) => current.map((shot, shotIndex) => (shotIndex === index ? nextShot : shot)));
  };

  const handleGenerate = async () => {
    setCopied(false);
    setError('');

    if (hasEmptyShots(shots)) {
      setError('四个分镜字段必须填写完整后才能生成。');
      return;
    }

    setIsGenerating(true);
    try {
      const next = useApi
        ? await generateWithModel(config, systemPrompt, shots, gridAspectRatioConfig)
        : buildLocalJson(shots, anchors, gridAspectRatioConfig);
      setOutput(formatJson(next));
      setToastMessage(useApi ? 'Gemini 已返回结果' : '本地 JSON 已生成完成');
    } catch (generationError) {
      const message = generationError instanceof Error ? generationError.message : '生成失败。';
      setError(message);
      setToastMessage('生成失败，请查看下方错误信息');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setShots(DEFAULT_SHOTS);
    setAnchors(DEFAULT_ANCHORS);
    setOutput(formatJson(buildLocalJson(DEFAULT_SHOTS, DEFAULT_ANCHORS, DEFAULT_GRID_ASPECT_RATIO_CONFIG)));
    resetConfig();
    setSystemPrompt(systemPromptTemplate);
    setUseApi(false);
    setError('');
    setCopied(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'storyboard-output.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPrompt = () => {
    const blob = new Blob([systemPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'system-prompt.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <div className="app-bg" />
      <header className="hero surface-panel">
        <div>
          <p className="eyebrow">NanoBananaPro 工作流</p>
          <h1>分镜 JSON 工作台</h1>
          <p className="hero__copy">
            在 2x2 网格中填写中文分镜，自动整理成英文 JSON。支持本地快速结构化，也支持接入
            Gemini 原生接口直接生成最终结果。
          </p>
        </div>
        <div className="hero__actions">
          <button className="primary-button" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? <RefreshCw className="spin" size={18} /> : <Wand2 size={18} />}
            {useApi ? '通过 Gemini 生成' : '本地生成 JSON'}
          </button>
          <button className="ghost-button" onClick={handleReset}>
            <RefreshCw size={18} />
            重置示例
          </button>
          <button className="ghost-button" onClick={handleDownloadPrompt}>
            <Download size={18} />
            导出提示词 MD
          </button>
        </div>
      </header>

      {toastMessage && (
        <div className="toast-notice" role="status" aria-live="polite">
          <BellRing size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="workspace-grid">
        <section className="left-column">
          <section className="panel surface-panel">
            <div className="panel__heading">
              <div>
                <p className="eyebrow">分镜输入</p>
                <h2>2×2 分镜网格</h2>
              </div>
              <p className="panel__subtext">每个镜头填写景别、运镜、画面内容与光线氛围。</p>
            </div>

            <div className="shot-grid">
              {shots.map((shot, index) => (
                <ShotCard key={shot.shotNumber} value={shot} onChange={(nextShot) => updateShot(index, nextShot)} />
              ))}
            </div>
          </section>

          <AnchorEditor value={anchors} onChange={setAnchors} disabled={useApi} />
        </section>

        <section className="right-column">
          <ConfigPanel
            config={config}
            gridAspectRatioConfig={gridAspectRatioConfig}
            useApi={useApi}
            systemPrompt={systemPrompt}
            onConfigFieldChange={updateConfigField}
            onGridAspectRatioChange={updateGridAspectRatioConfig}
            onUseApiChange={setUseApi}
            onSystemPromptChange={setSystemPrompt}
          />

          <section className="panel notice-panel surface-panel">
            <div className="panel__heading">
              <div>
                <p className="eyebrow">一致性检查</p>
                <h2>约束提醒</h2>
              </div>
              <span className={`status-pill ${effectiveWarnings.length === 0 ? 'status-pill--ok' : 'status-pill--warn'}`}>
                <Sparkles size={14} />
                {useApi ? 'API 模式未启用' : effectiveWarnings.length === 0 ? '状态稳定' : `发现 ${effectiveWarnings.length} 条提醒`}
              </span>
            </div>

            {useApi ? (
              <p className="notice-copy">当前使用 API 生成，视觉锚点不会参与请求，模型将自行生成 visual_anchors。</p>
            ) : effectiveWarnings.length === 0 ? (
              <p className="notice-copy">当前视觉锚点完整，可以稳定约束多镜头角色与场景一致性。</p>
            ) : (
              <ul className="warning-list">
                {effectiveWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}

            {error && <p className="error-banner">{error}</p>}
          </section>

          <OutputPanel
            output={output}
            isGenerating={isGenerating}
            copied={copied}
            onCopy={handleCopy}
            onDownload={handleDownload}
          />
        </section>
      </main>
    </div>
  );
}
