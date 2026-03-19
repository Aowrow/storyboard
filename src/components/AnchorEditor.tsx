import type { ChangeEvent } from 'react';
import type { VisualAnchors } from '../types';

interface AnchorEditorProps {
  value: VisualAnchors;
  onChange: (nextValue: VisualAnchors) => void;
  disabled: boolean;
}

const anchorFields: Array<{ key: keyof VisualAnchors; label: string; tip: string }> = [
  { key: 'character1', label: '主角色锚点', tip: '主角色外观、服装与气质' },
  { key: 'character2', label: '第二角色锚点', tip: '配角、丫鬟或第二角色' },
  { key: 'setting', label: '场景锚点', tip: '地点、建筑、环境氛围' },
  { key: 'keyProps', label: '关键道具锚点', tip: '关键道具、载具、发饰等' }
];

export default function AnchorEditor({ value, onChange, disabled }: AnchorEditorProps) {
  const handleChange = (key: keyof VisualAnchors) => (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({
      ...value,
      [key]: event.target.value
    });
  };

  return (
    <section className={`panel surface-panel ${disabled ? 'panel--disabled' : ''}`}>
      <div className="panel__heading">
        <div>
          <p className="eyebrow">一致性约束</p>
          <h2>视觉锚点</h2>
        </div>
        <p className="panel__subtext">
          {disabled ? '当前为 API 模式，本区域不会参与生成。' : '仅本地模式生效，会直接写入输出 JSON。'}
        </p>
      </div>

      <div className="anchors-grid">
        {anchorFields.map((field) => (
          <label key={field.key} className="field-group">
            <span className="field-group__label">{field.label}</span>
            <span className="field-group__tip">{field.tip}</span>
            <textarea rows={3} value={value[field.key]} onChange={handleChange(field.key)} disabled={disabled} />
          </label>
        ))}
      </div>
    </section>
  );
}
