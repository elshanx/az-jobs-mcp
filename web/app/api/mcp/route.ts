import { isOverMcpLimit } from '@/common/limits/limits';
import { mcpHandler } from '@/common/mcp/handler';

const tooMany = (): Response =>
  Response.json(
    { jsonrpc: '2.0', id: null, error: { code: -32_000, message: 'Too many requests. Try again in a minute.' } },
    { status: 429, headers: { 'Retry-After': '60' } },
  );

async function serve(request: Request): Promise<Response> {
  return (await isOverMcpLimit(request.headers)) ? tooMany() : mcpHandler.fetch(request);
}

export { serve as DELETE, serve as GET, serve as POST };
