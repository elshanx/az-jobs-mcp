import { mcpHandler } from '@/common/mcp/handler';

const serve = (request: Request): Promise<Response> => mcpHandler.fetch(request);

export { serve as DELETE, serve as GET, serve as POST };
