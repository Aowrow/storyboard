import { useCallback, useEffect, useState } from 'react';
import type { GridAspectRatioConfig, ModelConfig } from '../types';

const STORAGE_KEYS = {
  apiKey: 'storyboard_apiKey',
  baseUrl: 'storyboard_baseUrl',
  model: 'storyboard_model',
  gridAspectRatioEnabled: 'storyboard_gridAspectRatioEnabled',
  gridAspectRatioValue: 'storyboard_gridAspectRatioValue'
} as const;

export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  apiKey: '',
  model: 'gemini-2.5-flash'
};

export const DEFAULT_GRID_ASPECT_RATIO_CONFIG: GridAspectRatioConfig = {
  enabled: false,
  value: '1:1'
};

function readStoredConfig(): ModelConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_MODEL_CONFIG;
  }

  return {
    apiKey: localStorage.getItem(STORAGE_KEYS.apiKey) ?? DEFAULT_MODEL_CONFIG.apiKey,
    baseUrl: localStorage.getItem(STORAGE_KEYS.baseUrl) ?? DEFAULT_MODEL_CONFIG.baseUrl,
    model: localStorage.getItem(STORAGE_KEYS.model) ?? DEFAULT_MODEL_CONFIG.model
  };
}

export function usePersistentConfig() {
  const [config, setConfig] = useState<ModelConfig>(readStoredConfig);
  const [gridAspectRatioConfig, setGridAspectRatioConfig] = useState<GridAspectRatioConfig>(() => {
    if (typeof window === 'undefined') {
      return DEFAULT_GRID_ASPECT_RATIO_CONFIG;
    }

    return {
      enabled: localStorage.getItem(STORAGE_KEYS.gridAspectRatioEnabled) === 'true',
      value:
        (localStorage.getItem(STORAGE_KEYS.gridAspectRatioValue) as GridAspectRatioConfig['value'] | null) ??
        DEFAULT_GRID_ASPECT_RATIO_CONFIG.value
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.apiKey, config.apiKey);
    localStorage.setItem(STORAGE_KEYS.baseUrl, config.baseUrl);
    localStorage.setItem(STORAGE_KEYS.model, config.model);
  }, [config]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.gridAspectRatioEnabled, String(gridAspectRatioConfig.enabled));
    localStorage.setItem(STORAGE_KEYS.gridAspectRatioValue, gridAspectRatioConfig.value);
  }, [gridAspectRatioConfig]);

  const updateConfigField = useCallback(<K extends keyof ModelConfig>(key: K, value: ModelConfig[K]) => {
    setConfig((current) => ({
      ...current,
      [key]: value
    }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_MODEL_CONFIG);
    setGridAspectRatioConfig(DEFAULT_GRID_ASPECT_RATIO_CONFIG);
  }, []);

  const updateGridAspectRatioConfig = useCallback(
    <K extends keyof GridAspectRatioConfig>(key: K, value: GridAspectRatioConfig[K]) => {
      setGridAspectRatioConfig((current) => ({
        ...current,
        [key]: value
      }));
    },
    []
  );

  return {
    config,
    setConfig,
    gridAspectRatioConfig,
    updateConfigField,
    updateGridAspectRatioConfig,
    resetConfig
  };
}
