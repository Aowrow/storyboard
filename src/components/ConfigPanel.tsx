import type { ChangeEvent } from 'react';
import type { GridAspectRatioConfig, GridAspectRatioOption, ModelConfig } from '../types';

const GRID_ASPECT_RATIO_OPTIONS: GridAspectRatioOption[] = [
  '1:1',
  '1:4',
  '4:1',
  '1:8',
  '8:1',
  '2:3',
  '3:2',
  '3:4',
  '4:3',
  '4:5',
  '5:4',
  '16:9',
  '9:16',
  '21:9'
];

interface ConfigPanelProps {
  config: ModelConfig;
  gridAspectRatioConfig: GridAspectRatioConfig;
  useApi: boolean;
  systemPrompt: string;
  onConfigFieldChange: <K extends keyof ModelConfig>(key: K, value: ModelConfig[K]) => void;
  onGridAspectRatioChange: <K extends keyof GridAspectRatioConfig>(key: K, value: GridAspectRatioConfig[K]) => void;
  onUseApiChange: (next: boolean) => void;
  onSystemPromptChange: (next: string) => void;
}

export default function ConfigPanel({
  config,
  gridAspectRatioConfig,
  useApi,
  systemPrompt,
  onConfigFieldChange,
  onGridAspectRatioChange,
  onUseApiChange,
  onSystemPromptChange
}: ConfigPanelProps) {
  const updateField = (key: keyof ModelConfig) => (event: ChangeEvent<HTMLInputElement>) => {
    onConfigFieldChange(key, event.target.value);
  };

  const updateGridAspectRatioField =
    (key: keyof GridAspectRatioConfig) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const nextValue = key === 'enabled' ? (event.target as HTMLInputElement).checked : event.target.value;
      onGridAspectRatioChange(key, nextValue as GridAspectRatioConfig[typeof key]);
    };

  return (
    <section className="panel surface-panel">
      <div className="panel__heading">
        <div>
          <p className="eyebrow">Gemini 原生接口</p>
          <h2>系统提示词与接口配置</h2>
        </div>
        <label className="toggle-chip">
          <input type="checkbox" checked={useApi} onChange={(e) => onUseApiChange(e.target.checked)} />
          <span>启用 Gemini API</span>
        </label>
      </div>

      <div className="config-grid">
        <label className="field-group">
          <span className="field-group__label">接口地址</span>
          <input
            value={config.baseUrl}
            onChange={updateField('baseUrl')}
            placeholder="https://generativelanguage.googleapis.com/v1beta"
          />
        </label>
        <label className="field-group">
          <span className="field-group__label">模型名称</span>
          <input value={config.model} onChange={updateField('model')} placeholder="gemini-2.5-flash" />
        </label>
        <label className="field-group field-group--full">
          <span className="field-group__label">API Key</span>
          <input
            type="password"
            value={config.apiKey}
            onChange={updateField('apiKey')}
            placeholder="sk-..."
          />
        </label>
        <label className="field-group field-group--full">
          <span className="field-group__label">系统提示词（可导出为 /system-prompt.md）</span>
          <textarea rows={10} value={systemPrompt} onChange={(e) => onSystemPromptChange(e.target.value)} />
        </label>

        <div className="field-group field-group--full ratio-panel">
          <div className="ratio-panel__header">
            <span className="field-group__label">网格宽高比</span>
            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={gridAspectRatioConfig.enabled}
                onChange={updateGridAspectRatioField('enabled')}
              />
              <span>{gridAspectRatioConfig.enabled ? '已启用' : '未启用'}</span>
            </label>
          </div>
          <select
            value={gridAspectRatioConfig.value}
            onChange={updateGridAspectRatioField('value')}
            disabled={!gridAspectRatioConfig.enabled}
          >
            {GRID_ASPECT_RATIO_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="field-group__tip">启用后会覆盖输出结果中的 grid_aspect_ratio。</span>
        </div>
      </div>
    </section>
  );
}
