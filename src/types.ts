export interface ShotFormValue {
  shotNumber: string;
  camera: string;
  movement: string;
  content: string;
  lighting: string;
}

export interface VisualAnchors {
  character1: string;
  character2: string;
  setting: string;
  keyProps: string;
}

export interface OutputShot {
  shot_number: string;
  prompt_text: string;
}

export interface StoryboardJsonOutput {
  image_generation_model: string;
  grid_layout: string;
  grid_aspect_ratio: string;
  clean_mode: boolean;
  visual_anchors: {
    Character_1: string;
    Character_2: string;
    Setting: string;
    Key_Props: string;
  };
  shots: OutputShot[];
}

export interface ModelConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export type GridAspectRatioOption =
  | '1:1'
  | '1:4'
  | '4:1'
  | '1:8'
  | '8:1'
  | '2:3'
  | '3:2'
  | '3:4'
  | '4:3'
  | '4:5'
  | '5:4'
  | '16:9'
  | '9:16'
  | '21:9';

export interface GridAspectRatioConfig {
  enabled: boolean;
  value: GridAspectRatioOption;
}
