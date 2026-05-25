import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import mongoose from "mongoose";
import winston from "winston";

const logger = winston.createLogger({
  transports: [
    new winston.transports.Console({
      stderrLevels: ["info", "warn", "error"],
    })
  ],
  format: winston.format.simple()
});

const server = new Server(
  { name: "mongo-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

await mongoose.connect("mongodb://127.0.0.1:27017/testdb");
logger.info("MongoDB connected");

function getModel(collection: string) {
  if (mongoose.models[collection]) {
    return mongoose.models[collection];
  }
  return mongoose.model(collection, new mongoose.Schema({}, { strict: false }));
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "find_documents",
      description: "Find documents in a MongoDB collection",
      inputSchema: {
        type: "object",
        properties: {
          collection: { type: "string" },
          query: { type: "object" }
        },
        required: ["collection"]
      }
    },
    {
      name: "insert_document",
      description: "Insert a document into a MongoDB collection",
      inputSchema: {
        type: "object",
        properties: {
          collection: { type: "string" },
          document: { type: "object" }
        },
        required: ["collection", "document"]
      }
    },
    {
      name: "update_document",
      description: "Update a document in a MongoDB collection",
      inputSchema: {
        type: "object",
        properties: {
          collection: { type: "string" },
          filter: { type: "object" },
          update: { type: "object" }
        },
        required: ["collection", "filter", "update"]
      }
    },
    {
      name: "delete_document",
      description: "Delete a document from a MongoDB collection",
      inputSchema: {
        type: "object",
        properties: {
          collection: { type: "string" },
          filter: { type: "object" }
        },
        required: ["collection", "filter"]
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const { collection, query = {}, document, filter, update } = args as any;

  const Model = getModel(collection);

  switch (name) {
    case "find_documents": {
      const docs = await Model.find(query).limit(10);
      return { content: [{ type: "text", text: JSON.stringify(docs, null, 2) }] };
    }
    case "insert_document": {
      const result = await Model.create(document);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    }
    case "update_document": {
  const existing = await Model.findOne(filter);
  if (!existing) {
    return { content: [{ type: "text", text: "No document found matching filter" }] };
  }
  
  // Prevent double $set wrapping
  const updatePayload = update.$set ? update : { $set: update };
  
  const result = await mongoose.connection
    .collection(collection)
    .updateOne(filter, updatePayload);
    
  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}
    case "delete_document": {
      const result = await Model.deleteOne(filter);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);

logger.info("MCP Server running");