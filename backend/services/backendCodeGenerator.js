/**
 * Generates modular, production-ready backend starter code
 * consistent with the approved architecture, components, APIs, and database.
 */

function generateBackendCode(architecture, options = {}) {
  const files = [];
  const apis = architecture?.apis || [];
  const components = architecture?.hld?.components || [];
  const nodes = architecture?.diagramData?.nodes || [];

  const hasMongo = nodes.some((n) => /mongo/i.test(`${n.data?.label} ${n.data?.technology}`));
  const dbType = hasMongo ? 'mongodb' : 'postgresql';

  // 1. package.json
  const packageJson = {
    name: 'archmind-backend',
    version: '1.0.0',
    description: 'Production-grade backend service scaffolded by ArchMind 2.0',
    main: 'src/server.js',
    scripts: {
      start: 'node src/server.js',
      dev: 'nodemon src/server.js',
      test: 'node --test',
    },
    dependencies: {
      cors: '^2.8.5',
      dotenv: '^16.4.5',
      express: '^4.19.2',
      jsonwebtoken: '^9.0.2',
      bcryptjs: '^2.4.3',
      ...(hasMongo ? { mongoose: '^8.3.1' } : { pg: '^8.11.5' }),
    },
    devDependencies: {
      nodemon: '^3.1.0',
    },
  };

  files.push({
    path: 'backend/package.json',
    name: 'package.json',
    language: 'json',
    category: 'backend',
    content: JSON.stringify(packageJson, null, 2),
  });

  // 2. .env.example
  const envExample = `# Server Configuration
PORT=5000
NODE_ENV=development

# Security & Authentication
JWT_SECRET=your_jwt_secret_change_in_production
JWT_EXPIRES_IN=24h

# Database Configuration
${
  hasMongo
    ? 'MONGO_URI=mongodb://localhost:27017/app_database'
    : 'DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/app_database'
}

# Caching & Queue (if applicable)
REDIS_URL=redis://localhost:6379
`;

  files.push({
    path: 'backend/.env.example',
    name: '.env.example',
    language: 'plaintext',
    category: 'config',
    content: envExample,
  });

  // 3. src/config/database.js
  let dbConfigCode = '';
  if (hasMongo) {
    dbConfigCode = `const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/app_db';
  try {
    await mongoose.connect(uri);
    console.log('[DB] MongoDB successfully connected.');
  } catch (err) {
    console.error('[DB] MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = { connectDatabase };
`;
  } else {
    dbConfigCode = `const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@localhost:5432/app_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle database client', err);
});

async function connectDatabase() {
  try {
    const client = await pool.connect();
    console.log('[DB] PostgreSQL pool connected successfully.');
    client.release();
  } catch (err) {
    console.error('[DB] PostgreSQL connection error:', err.message);
  }
}

module.exports = { pool, connectDatabase, query: (text, params) => pool.query(text, params) };
`;
  }

  files.push({
    path: 'backend/src/config/database.js',
    name: 'database.js',
    language: 'javascript',
    category: 'backend',
    content: dbConfigCode,
  });

  // 4. src/middleware/auth.js
  const authMiddlewareCode = `const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied: Missing or malformed Bearer token.',
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authorization token.',
    });
  }
}

module.exports = { requireAuth };
`;

  files.push({
    path: 'backend/src/middleware/auth.js',
    name: 'auth.js',
    language: 'javascript',
    category: 'backend',
    content: authMiddlewareCode,
  });

  // 5. src/middleware/errorHandler.js
  const errorHandlerCode = `function errorHandler(err, req, res, next) {
  console.error('[SERVER ERROR]', {
    message: err.message,
    path: req.path,
    method: req.method,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode < 500 ? err.message : 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
}

module.exports = { errorHandler };
`;

  files.push({
    path: 'backend/src/middleware/errorHandler.js',
    name: 'errorHandler.js',
    language: 'javascript',
    category: 'backend',
    content: errorHandlerCode,
  });

  // 6. Partition APIs by resource group (e.g. /api/users, /api/orders, /api/auth)
  const resourceGroups = {};
  apis.forEach((api) => {
    const parts = (api.path || '').split('/').filter(Boolean);
    const resource = parts[1] || parts[0] || 'resource';
    if (!resourceGroups[resource]) resourceGroups[resource] = [];
    resourceGroups[resource].push(api);
  });

  // If no apis present, create a sample resource group
  if (Object.keys(resourceGroups).length === 0) {
    resourceGroups['items'] = [
      { method: 'GET', path: '/api/items', description: 'List items', authRequired: false },
      { method: 'POST', path: '/api/items', description: 'Create item', authRequired: true },
    ];
  }

  // Generate Routes & Controllers for each resource
  const routerMounts = [];

  Object.entries(resourceGroups).forEach(([resource, apiList]) => {
    const resourceName = capitalize(resource);
    routerMounts.push({
      path: `/api/${resource}`,
      file: `./routes/${resource}Routes`,
    });

    // Controller
    let controllerCode = `/**\n * Controller for ${resourceName}\n * Generated by ArchMind 2.0\n */\n\n`;
    apiList.forEach((api) => {
      const fnName = getHandlerFnName(api.method, api.path);
      controllerCode += `exports.${fnName} = async (req, res, next) => {\n`;
      controllerCode += `  try {\n`;
      controllerCode += `    // ${api.description || 'Handle request'}\n`;
      controllerCode += `    return res.status(200).json({\n`;
      controllerCode += `      success: true,\n`;
      controllerCode += `      message: '${api.description || 'Operation successful'}',\n`;
      controllerCode += `      data: req.body || null,\n`;
      controllerCode += `    });\n`;
      controllerCode += `  } catch (err) {\n`;
      controllerCode += `    next(err);\n`;
      controllerCode += `  }\n};\n\n`;
    });

    files.push({
      path: `backend/src/controllers/${resource}Controller.js`,
      name: `${resource}Controller.js`,
      language: 'javascript',
      category: 'backend',
      content: controllerCode,
    });

    // Route
    let routeCode = `const express = require('express');\nconst router = express.Router();\n`;
    routeCode += `const controller = require('../controllers/${resource}Controller');\n`;
    routeCode += `const { requireAuth } = require('../middleware/auth');\n\n`;

    apiList.forEach((api) => {
      const method = (api.method || 'GET').toLowerCase();
      const fnName = getHandlerFnName(api.method, api.path);
      const subPath = api.path.replace(new RegExp(`^/api/${resource}`), '') || '/';
      const expressPath = subPath.replace(/{([a-zA-Z0-9_]+)}/g, ':$1');

      if (api.authRequired !== false) {
        routeCode += `router.${method}('${expressPath}', requireAuth, controller.${fnName});\n`;
      } else {
        routeCode += `router.${method}('${expressPath}', controller.${fnName});\n`;
      }
    });

    routeCode += `\nmodule.exports = router;\n`;

    files.push({
      path: `backend/src/routes/${resource}Routes.js`,
      name: `${resource}Routes.js`,
      language: 'javascript',
      category: 'backend',
      content: routeCode,
    });
  });

  // 7. src/server.js
  let serverCode = `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDatabase } = require('./config/database');
const { errorHandler } = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Mount Routes
${routerMounts.map((m) => `app.use('${m.path}', require('${m.file}'));`).join('\n')}

// Global Error Handler
app.use(errorHandler);

// Bootstrap
async function startServer() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(\`[SERVER] Running on http://localhost:\${PORT} in \${process.env.NODE_ENV || 'development'} mode\`);
  });
}

startServer();
`;

  files.push({
    path: 'backend/src/server.js',
    name: 'server.js',
    language: 'javascript',
    category: 'backend',
    content: serverCode,
  });

  return files;
}

function getHandlerFnName(method, path) {
  const clean = path.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  return `${(method || 'get').toLowerCase()}_${clean || 'root'}`;
}

function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

module.exports = {
  generateBackendCode,
};
