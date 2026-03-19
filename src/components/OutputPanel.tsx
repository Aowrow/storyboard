import { Check, Copy, Download, Sparkles } from 'lucide-react';

interface OutputPanelProps {
  output: string;
  isGenerating: boolean;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}

export default function OutputPanel({
  output,
  isGenerating,
  copied,
  onCopy,
  onDownload
}: OutputPanelProps) {
  return (
    <section className="panel output-panel">
      <div className="panel__heading">
        <div>
          <p className="eyebrow">输出结果</p>
          <h2>生成的 JSON</h2>
        </div>

        <div className="action-row action-row--tight">
          <button className="ghost-button" onClick={onCopy} disabled={!output}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? '已复制' : '复制'}
          </button>
          <button className="ghost-button" onClick={onDownload} disabled={!output}>
            <Download size={16} />
            下载
          </button>
        </div>
      </div>

      <div className="output-shell">
        <div className="output-shell__status">
          <Sparkles size={16} />
          <span>{isGenerating ? '正在生成结构化结果…' : '可复制、下载，或继续用于后续调用'}</span>
        </div>
        <pre>{output || '{\n  "image_generation_model": "NanoBananaPro"\n}'}</pre>
      </div>
    </section>
  );
}
