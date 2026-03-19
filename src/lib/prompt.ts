import type {
  GridAspectRatioConfig,
  ModelConfig,
  ShotFormValue,
  StoryboardJsonOutput,
  VisualAnchors
} from '../types';

const NEGATIVE_SUFFIX =
  '--no text, no speech bubbles, no watermark, no comic panels, no splitting lines, no onomatopoeia';

const compositionKeywords = [
  'Symmetrical Composition',
  'Leading Lines',
  'Rule of Thirds',
  'Shallow Depth of Field'
];

function cameraToken(camera: string): string {
  const known = ['EWS', 'WS', 'FS', 'MS', 'CU', 'ECU'];
  const match = known.find((item) => camera.toUpperCase().includes(item));
  return match ? `[${match}]` : '[Cinematic Shot]';
}

function angleToken(camera: string): string {
  if (camera.includes('低角度')) return '[Low Angle]';
  if (camera.includes('高角度')) return '[High Angle]';
  if (camera.includes('平视')) return '[Eye Level]';
  return '[Cinematic Framing]';
}

function movementHint(movement: string): string {
  const normalized = movement.toLowerCase();
  if (normalized.includes('tracking') || movement.includes('跟随')) return 'dynamic motion-implied framing';
  if (normalized.includes('push') || movement.includes('缓推')) return 'intimate dramatic emphasis';
  if (normalized.includes('pan') || movement.includes('扫')) return 'guided visual flow';
  return 'stable cinematic framing';
}

function englishifyFragment(value: string): string {
  return value
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/，/g, ', ')
    .replace(/。/g, '. ')
    .replace(/、/g, ', ')
    .replace(/“/g, '"')
    .replace(/”/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildLocalJson(
  shots: ShotFormValue[],
  anchors: VisualAnchors,
  gridAspectRatioConfig: GridAspectRatioConfig
): StoryboardJsonOutput {
  return {
    image_generation_model: 'NanoBananaPro',
    grid_layout: '2x2',
    grid_aspect_ratio: gridAspectRatioConfig.enabled ? gridAspectRatioConfig.value : '1:1',
    clean_mode: true,
    visual_anchors: {
      Character_1: anchors.character1.trim(),
      Character_2: anchors.character2.trim(),
      Setting: anchors.setting.trim(),
      Key_Props: anchors.keyProps.trim()
    },
    shots: shots.map((shot, index) => {
      const composition = compositionKeywords[index % compositionKeywords.length];
      const camera = englishifyFragment(shot.camera);
      const content = englishifyFragment(shot.content);
      const lighting = englishifyFragment(shot.lighting);
      const movement = englishifyFragment(shot.movement);

      return {
        shot_number: shot.shotNumber,
        prompt_text:
          `${cameraToken(camera)} ${angleToken(camera)} [${composition}], ` +
          `${content}, ${movementHint(movement)}, ${lighting}, photorealistic cinematic detail, textured atmosphere, consistent character design, ${NEGATIVE_SUFFIX}`
      };
    })
  };
}

export function buildUserPrompt(shots: ShotFormValue[], gridAspectRatioConfig: GridAspectRatioConfig): string {
  const shotBlocks = shots
    .map(
      (shot, index) => `
${index + 1}.
景别与角度：${shot.camera}
运镜：${shot.movement}
画面内容：${shot.content}
光线与氛围：${shot.lighting}`
    )
    .join('\n');

  return `请把以下 4 条中文分镜转换成英文 JSON，只输出 JSON。

固定要求：
- image_generation_model = "NanoBananaPro"
- grid_layout = "2x2"
- grid_aspect_ratio = "${gridAspectRatioConfig.enabled ? gridAspectRatioConfig.value : '1:1'}"
- clean_mode = true
- 自动生成 visual_anchors
- 每条分镜对应一个 shots 项
- prompt_text 需要包含镜头、构图、主体、动作、光线、氛围和电影级细节
- 每个 prompt_text 结尾必须包含：${NEGATIVE_SUFFIX}

四个分镜如下：
${shotBlocks}`;
}

function buildGeminiEndpoint(baseUrl: string, modelName: string): string {
  let normalized = baseUrl.trim();
  if (!normalized) {
    normalized = 'https://generativelanguage.googleapis.com';
  }

  normalized = normalized.replace(/\/+$/, '');

  if (normalized.includes(':generateContent')) {
    return normalized;
  }

  if (/\/models\/[^/]+$/.test(normalized)) {
    return `${normalized}:generateContent`;
  }

  if (normalized.endsWith('/models')) {
    return `${normalized}/${modelName}:generateContent`;
  }

  if (/\/v1beta$|\/v1$/.test(normalized)) {
    return `${normalized}/models/${modelName}:generateContent`;
  }

  return `${normalized}/v1beta/models/${modelName}:generateContent`;
}

function appendKeyParam(url: string, apiKey: string): string {
  if (!apiKey || url.includes('key=')) {
    return url;
  }

  const joiner = url.includes('?') ? '&' : '?';
  return `${url}${joiner}key=${encodeURIComponent(apiKey)}`;
}

function stripMarkdownFence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed.startsWith('```')) {
    return trimmed;
  }

  return trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
}

async function extractGeminiError(response: Response): Promise<string> {
  const text = await response.text().catch(() => '');

  try {
    const parsed = JSON.parse(text) as { error?: { message?: string } };
    if (parsed.error?.message) {
      return parsed.error.message;
    }
  } catch {}

  if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
    return 'The endpoint returned HTML instead of Gemini JSON. Check the Gemini base URL and make sure it targets the native Gemini REST API.';
  }

  return text || response.statusText || 'Gemini request failed.';
}

function extractTextFromGeminiResponse(payload: unknown): string {
  const parsed = payload as {
    candidates?: Array<{
      finishReason?: string;
      finish_reason?: string;
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
    error?: { message?: string };
  };

  if (parsed.error?.message) {
    throw new Error(parsed.error.message);
  }

  const candidate = parsed.candidates?.[0];
  if (!candidate) {
    throw new Error('Gemini returned no candidates.');
  }

  const finishReason = candidate.finishReason || candidate.finish_reason;
  if (finishReason === 'SAFETY') {
    throw new Error('Gemini blocked the content because of safety filters.');
  }

  const text = candidate.content?.parts?.map((part) => part.text ?? '').join('').trim();
  if (!text) {
    throw new Error('Gemini returned no text parts.');
  }

  return stripMarkdownFence(text);
}

export async function generateWithModel(
  config: ModelConfig,
  systemPrompt: string,
  shots: ShotFormValue[],
  gridAspectRatioConfig: GridAspectRatioConfig
): Promise<StoryboardJsonOutput> {
  const endpoint = appendKeyParam(buildGeminiEndpoint(config.baseUrl, config.model), config.apiKey);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
      'x-goog-api-key': config.apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: buildUserPrompt(shots, gridAspectRatioConfig) }]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errorMessage = await extractGeminiError(response);
    throw new Error(`Gemini request failed (${response.status}): ${errorMessage}`);
  }

  const payload = (await response.json()) as unknown;
  const content = extractTextFromGeminiResponse(payload);

  try {
    const parsed = JSON.parse(content) as StoryboardJsonOutput;
    return {
      ...parsed,
      grid_aspect_ratio: gridAspectRatioConfig.enabled ? gridAspectRatioConfig.value : parsed.grid_aspect_ratio
    };
  } catch {
    throw new Error(
      'Gemini returned non-JSON content. Check the system prompt or model capability, or try a Gemini 1.5/2.5 text model that supports JSON output reliably.'
    );
  }
}
