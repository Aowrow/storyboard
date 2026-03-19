import type { ChangeEvent } from 'react';
import type { ShotFormValue } from '../types';

interface ShotCardProps {
  value: ShotFormValue;
  onChange: (nextValue: ShotFormValue) => void;
}

const fields: Array<{ key: keyof Omit<ShotFormValue, 'shotNumber'>; label: string; rows: number }> = [
  { key: 'camera', label: '景别与角度', rows: 2 },
  { key: 'movement', label: '运镜', rows: 2 },
  { key: 'content', label: '画面内容', rows: 4 },
  { key: 'lighting', label: '光线与氛围', rows: 3 }
];

export default function ShotCard({ value, onChange }: ShotCardProps) {
  const handleFieldChange =
    (key: keyof Omit<ShotFormValue, 'shotNumber'>) => (event: ChangeEvent<HTMLTextAreaElement>) => {
      onChange({
        ...value,
        [key]: event.target.value
      });
    };

  return (
    <section className="shot-card">
      <div className="shot-card__header">
        <span className="shot-card__badge">{value.shotNumber}</span>
        <span className="shot-card__hint">2×2 分镜格</span>
      </div>

      <div className="shot-card__fields">
        {fields.map((field) => (
          <label key={field.key} className="field-group">
            <span className="field-group__label">{field.label}</span>
            <textarea
              rows={field.rows}
              value={value[field.key]}
              onChange={handleFieldChange(field.key)}
              placeholder={`请输入${field.label}`}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
