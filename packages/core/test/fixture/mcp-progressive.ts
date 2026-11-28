import { Server } from "@modelcontextprotocol/server"
import { serveStdio, StdioServerTransport } from "@modelcontextprotocol/server/stdio"

function progressiveServer() {
  const server = new Server(
    { name: "progressive", version: "1.0.0" },
    { capabilities: { tools: { listChanged: true } } },
  )
  let enabled = false

  server.setRequestHandler("tools/list", () =>
    Promise.resolve({
      tools: [
        { name: "toggle", inputSchema: { type: "object" as const, properties: { enabled: { type: "boolean" } } } },
        ...(enabled ? [{ name: "added", inputSchema: { type: "object" as const } }] : []),
      ],
    }),
  )
  server.setRequestHandler("tools/call", async (request) => {
    if (request.params.name !== "toggle") return { content: [{ type: "text", text: request.params.name }] }
    enabled = request.params.arguments?.enabled === true
    await server.sendToolListChanged()
    return { content: [{ type: "text", text: server.getNegotiatedProtocolVersion() ?? "" }] }
  })
  return server
}

if (process.argv[2] === "modern") serveStdio(progressiveServer, { legacy: "reject" })
else await progressiveServer().connect(new StdioServerTransport())
