import { loadConfig } from '../src/config';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'fs';
import { resolve } from 'path';

jest.mock('fs');
jest.mock('path');

describe('loadConfig', () => {
  const mockedExistsSync = existsSync as jest.MockedFunction<typeof existsSync>;
  const mockedReadFileSync = readFileSync as jest.MockedFunction<typeof readFileSync>;
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...originalEnv };
    delete process.env.OPENAI_API_KEY;
    delete process.env.CODEREVIEW_MODEL;
    delete process.env.CODEREVIEW_BASE_URL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should return default config when no config file exists', () => {
    mockedExistsSync.mockReturnValue(false);

    const config = loadConfig();

    expect(config.model).toBe('gpt-4o-mini');
    expect(config.maxTokens).toBe(4000);
    expect(config.temperature).toBe(0.3);
    expect(config.reviewFocus).toContain('security');
    expect(config.outputFormat).toBe('text');
  });

  it('should load config from specified path', () => {
    const customConfig = {
      model: 'gpt-4o',
      maxTokens: 8000,
    };

    mockedExistsSync.mockImplementation((path) => path === '/custom/config.json');
    mockedReadFileSync.mockReturnValue(JSON.stringify(customConfig));

    const config = loadConfig('/custom/config.json');

    expect(config.model).toBe('gpt-4o');
    expect(config.maxTokens).toBe(8000);
    expect(config.temperature).toBe(0.3); // default
  });

  it('should merge environment variables', () => {
    mockedExistsSync.mockReturnValue(false);
    process.env.OPENAI_API_KEY = 'test-api-key';
    process.env.CODEREVIEW_MODEL = 'custom-model';

    const config = loadConfig();

    expect(config.openaiApiKey).toBe('test-api-key');
    expect(config.model).toBe('custom-model');
  });

  it('should handle invalid JSON in config file gracefully', () => {
    mockedExistsSync.mockReturnValue(true);
    mockedReadFileSync.mockReturnValue('invalid json');

    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    const config = loadConfig();

    expect(consoleSpy).toHaveBeenCalled();
    expect(config.model).toBe('gpt-4o-mini'); // falls back to default

    consoleSpy.mockRestore();
  });
});
