import type { ShotFormValue, VisualAnchors } from './types';

export const DEFAULT_SHOTS: ShotFormValue[] = [
  {
    shotNumber: 'Shot_1',
    camera: 'EWS (大远景), 平视',
    movement: 'Static (固定)',
    content: '杏花巷全景。一辆平平无奇的青帷马车停在苏婉柔的小院门口，巷弄狭窄阴暗。',
    lighting: 'Natural (自然光), 略带清冷的午后色调'
  },
  {
    shotNumber: 'Shot_2',
    camera: 'MS (中景), 平视',
    movement: 'Tracking (跟随)',
    content: '苏婉柔（小腹微隆）提着大包小包，神色鬼鬼祟祟地走出院门，回身示意丫鬟快走。',
    lighting: 'Natural, 光线斑驳，营造不安感'
  },
  {
    shotNumber: 'Shot_3',
    camera: 'CU (特写), 低角度',
    movement: 'Static',
    content: '镜头扫过苏婉柔隆起的腹部，随后上移。',
    lighting: '强调细节，暗示身份危机'
  },
  {
    shotNumber: 'Shot_4',
    camera: 'ECU (极端特写), 平视',
    movement: 'Slow Push-In (缓推)',
    content: '苏婉柔发间那一支“赤金嵌珊瑚蝶恋花步摇”。金光在阳光下闪烁，极其刺眼。',
    lighting: 'High-Key (高调), 局部高光，突出讽刺感'
  }
];

export const DEFAULT_ANCHORS: VisualAnchors = {
  character1:
    'Su Wanrou, a delicate woman in late pregnancy, wearing pale silk robes and an ornate butterfly-and-coral gold hairpin.',
  character2: 'A maidservant following closely, understated clothing, anxious and hurried demeanor.',
  setting:
    'Xinghua Alley, a narrow stone-paved lane with weathered wooden courtyard gates and a subdued historical atmosphere.',
  keyProps:
    'A plain green-curtained horse carriage, several travel bundles, and a rose-gold butterfly hairpin with coral inlay.'
};

export const DEFAULT_SYSTEM_PROMPT_PATH = 'system-prompt.md';
