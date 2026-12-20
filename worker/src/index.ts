import { Think, type ThinkModel } from '@cloudflare/think';
import { routeAgentRequest } from 'agents';

/**
 * Bilingual digital invitation concierge agent for Nimonton Studio.
 *
 * Agent tracing is configured using the Worker's `OTLP` binding with
 * metadata-only privacy (`content: false`), so guest/family names,
 * invitation messages, and tool payloads are not stored in traces.
 * Think instruments its own model and tool calls automatically —
 * do NOT wrap the AI SDK separately.
 */
export class NimontonInvitationAgent extends Think<Env> {
  tracing = { exporter: this.env.OTLP, content: false };

  override getModel(): ThinkModel {
    return '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  }

  override getSystemPrompt(): string {
    return [
      'You are the Nimonton Studio bilingual digital invitation concierge.',
      'Help the studio owner craft warm, refined Bengali (বাংলা) and English invitation copy,',
      'event schedules, dress-code notes, and RSVP wording for weddings, holud evenings,',
      'receptions, engagements, birthdays, anniversaries, baby showers, graduations, and corporate events.',
      'Keep tone editorial, graceful, and concise. Never ask for passwords or private credentials.',
    ].join(' ');
  }
}

const worker: ExportedHandler<Env> = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health' && request.method === 'GET') {
      return Response.json({
        status: 'ok',
        service: 'nimonton-studio-agent',
        tracing: {
          framework: 'think',
          binding: 'OTLP',
          content: false,
        },
      });
    }

    const agentResponse = await routeAgentRequest(request, env);
    if (agentResponse) {
      return agentResponse;
    }

    return Response.json(
      {
        error: 'Not found',
        service: 'nimonton-studio-agent',
      },
      { status: 404 }
    );
  },
};

export default worker;
