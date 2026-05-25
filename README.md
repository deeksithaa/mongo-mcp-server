# MongoDB MCP Server

A Model Context Protocol (MCP) server that provides programmatic access to MongoDB operations through a standardized interface. This server enables seamless integration with MCP-compatible clients for database operations.

## Features

- **Find Documents** - Query documents from any MongoDB collection
- **Insert Documents** - Add new documents to a collection
- **Update Documents** - Modify existing documents with flexible filtering
- **Delete Documents** - Remove documents from a collection
- Built-in logging with Winston
- Support for dynamic Mongoose schemas

## Prerequisites

Before running this project, ensure you have:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (local or remote instance) - [Download here](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mongo-mcp-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Ensure MongoDB is running**
   
   **Local MongoDB (default):**
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # Or start MongoDB manually
   mongod
   ```
   
   The server expects MongoDB at `mongodb://127.0.0.1:27017/testdb`

## Setup

### Database Configuration

The server connects to a local MongoDB instance by default. To modify the connection string, edit [src/index.ts](src/index.ts) line 15:

```typescript
await mongoose.connect("mongodb://127.0.0.1:27017/testdb");
```

Replace with your MongoDB connection URI:
```typescript
await mongoose.connect("mongodb+srv://username:password@cluster.mongodb.net/dbname");
```

### VS Code MCP Integration

If using VS Code with MCP support, the server is already configured in [.vscode/mcp.json](.vscode/mcp.json). The configuration automatically starts the server using `tsx`.

## Running the Server

### Development Mode
```bash
npm run dev
# or
npx tsx src/index.ts
```

### From VS Code
If VS Code recognizes MCP servers, the `mongo-mcp` server should appear automatically in the MCP extension.

### As an MCP Client
The server communicates via stdio and can be used by any MCP-compatible client.

## Available Tools

### 1. Find Documents
Query documents from a collection.

**Parameters:**
- `collection` (string, required) - Collection name
- `query` (object, optional) - MongoDB query filter

**Example:**
```json
{
  "collection": "users",
  "query": { "age": { "$gt": 18 } }
}
```

### 2. Insert Document
Create a new document in a collection.

**Parameters:**
- `collection` (string, required) - Collection name
- `document` (object, required) - Document to insert

**Example:**
```json
{
  "collection": "users",
  "document": { "name": "John", "email": "john@example.com", "age": 25 }
}
```

### 3. Update Document
Update an existing document.

**Parameters:**
- `collection` (string, required) - Collection name
- `filter` (object, required) - Query to find document
- `update` (object, required) - Update operations

**Example:**
```json
{
  "collection": "users",
  "filter": { "_id": "507f1f77bcf86cd799439011" },
  "update": { "age": 26, "status": "active" }
}
```

### 4. Delete Document
Remove a document from a collection.

**Parameters:**
- `collection` (string, required) - Collection name
- `filter` (object, required) - Query to find document to delete

**Example:**
```json
{
  "collection": "users",
  "filter": { "email": "john@example.com" }
}
```

## Project Structure

```
mongo-mcp-server/
├── src/
│   └── index.ts          # Main server implementation
├── .vscode/
│   └── mcp.json          # MCP configuration for VS Code
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

## Dependencies

- **@anthropic-ai/sdk** - Anthropic SDK integration
- **@modelcontextprotocol/sdk** - MCP protocol implementation
- **mongoose** - MongoDB object modeling
- **winston** - Logging library
- **typescript** - TypeScript support (dev)
- **tsx** - TypeScript executor (dev)
- **ts-node** - TypeScript Node runner (dev)

## Troubleshooting

### MongoDB Connection Error
- Verify MongoDB is running: `mongosh` or `mongo`
- Check connection string in [src/index.ts](src/index.ts)
- Ensure port 27017 is accessible

### Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Compilation Errors
```bash
# Ensure TypeScript version matches
npm install typescript@latest
```

## Environment Variables (Optional)

You can extend the project to use environment variables:

```typescript
const mongoUrl = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/testdb";
await mongoose.connect(mongoUrl);
```

Then run with:
```bash
MONGODB_URI="mongodb://localhost:27017/mydb" npx tsx src/index.ts
```

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or questions, please open an issue on the GitHub repository.
