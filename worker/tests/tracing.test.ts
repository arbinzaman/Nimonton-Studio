import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

function stripJsonComments(input: string): string {
  return input.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('Cloudflare Agent Tracing configuration', () => {
  const workerRoot = path.resolve(import.meta.dirname, '..');

  it('declares OTLP binding in wrangler.jsonc without legacy observability.agents', () => {
    const raw = fs.readFileSync(path.join(workerRoot, 'wrangler.jsonc'), 'utf8');
    const config = JSON.parse(stripJsonComments(raw));

    expect(config.otlp).toEqual({ binding: 'OTLP' });
    expect(config.observability?.agents).toBeUndefined();
    expect(config.durable_objects?.bindings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'NimontonInvitationAgent',
          class_name: 'NimontonInvitationAgent',
        }),
      ])
    );
  });

  it('configures metadata-only Think tracing exactly once using this.env.OTLP', () => {
    const source = fs.readFileSync(path.join(workerRoot, 'src/index.ts'), 'utf8');

    expect(source).toContain('extends Think<Env>');
    expect(source).toContain('tracing = { exporter: this.env.OTLP, content: false }');
    expect(source).not.toContain('wrapAISDK');
    expect(source).not.toContain('otlpTracing(');
  });

  it('includes OTLP binding in generated Env types', () => {
    const types = fs.readFileSync(path.join(workerRoot, 'worker-configuration.d.ts'), 'utf8');
    expect(types).toContain('OTLP:');
    expect(types).toContain('ingest(');
  });
});
