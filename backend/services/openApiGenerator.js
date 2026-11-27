/**
 * Generates valid OpenAPI 3.1 specifications in both JSON and YAML format
 * based on the approved architecture API specifications.
 */

function generateOpenApiSpec(architecture, projectMetadata = {}) {
  const apis = architecture?.apis || [];
  const projectName = projectMetadata.name || 'ArchMind Generated API';
  const projectDesc = projectMetadata.description || 'Production API generated from software architecture specifications';
  const version = projectMetadata.version || '1.0.0';

  const paths = {};
  const schemas = {};

  // Infer schemas from DB tables if available
  const tables = architecture?.dbSchema?.tables || [];
  tables.forEach((table) => {
    const properties = {};
    const required = [];
    (table.columns || []).forEach((col) => {
      let openApiType = 'string';
      const colType = (col.type || '').toLowerCase();
      if (colType.includes('int') || colType.includes('serial')) openApiType = 'integer';
      else if (colType.includes('bool')) openApiType = 'boolean';
      else if (colType.includes('json')) openApiType = 'object';
      else if (colType.includes('timestamp') || colType.includes('date')) {
        openApiType = 'string';
      }

      properties[col.name] = {
        type: openApiType,
        description: `${col.name} attribute`,
      };

      if ((col.constraints || '').toLowerCase().includes('not null') || col.name === table.primaryKey) {
        required.push(col.name);
      }
    });

    schemas[table.name] = {
      type: 'object',
      properties,
      ...(required.length > 0 ? { required } : {}),
    };
  });

  // Default Error Schema
  schemas['ErrorResponse'] = {
    type: 'object',
    required: ['message'],
    properties: {
      message: { type: 'string', description: 'Error message description' },
      code: { type: 'string', description: 'Machine-readable error code' },
      details: { type: 'object', description: 'Additional debug details' },
    },
  };

  // Build Paths
  apis.forEach((api) => {
    let cleanPath = api.path || '/api/resource';
    if (!cleanPath.startsWith('/')) cleanPath = `/${cleanPath}`;

    // Convert :id style route parameters to {id} OpenAPI standard
    cleanPath = cleanPath.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');

    if (!paths[cleanPath]) {
      paths[cleanPath] = {};
    }

    const method = (api.method || 'GET').toLowerCase();
    const isAuth = api.authRequired !== false;

    // Detect path parameters
    const pathParams = [];
    const paramMatches = cleanPath.match(/{([a-zA-Z0-9_]+)}/g);
    if (paramMatches) {
      paramMatches.forEach((match) => {
        const paramName = match.replace(/[{}]/g, '');
        pathParams.push({
          name: paramName,
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: `Unique identifier for ${paramName}`,
        });
      });
    }

    const operation = {
      summary: api.description || `${method.toUpperCase()} ${cleanPath}`,
      description: api.description || `Handles ${method.toUpperCase()} operation on ${cleanPath}`,
      operationId: `${method}_${cleanPath.replace(/[^a-zA-Z0-9]/g, '_')}`,
      responses: {
        '200': {
          description: 'Successful operation',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { type: 'object' },
                },
              },
            },
          },
        },
        '400': {
          description: 'Bad Request - Validation or parameter error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        '500': {
          description: 'Internal Server Error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    };

    if (pathParams.length > 0) {
      operation.parameters = pathParams;
    }

    if (isAuth) {
      operation.security = [{ bearerAuth: [] }];
      operation.responses['401'] = {
        description: 'Unauthorized - Missing or invalid Bearer token',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      };
    }

    if (['post', 'put', 'patch'].includes(method)) {
      operation.requestBody = {
        required: true,
        description: 'Payload for the request',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                payload: { type: 'object', description: 'Request attributes' },
              },
            },
          },
        },
      };
    }

    paths[cleanPath][method] = operation;
  });

  const openApiSpec = {
    openapi: '3.1.0',
    info: {
      title: projectName,
      description: projectDesc,
      version,
      contact: {
        name: 'ArchMind Developer Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local Development Server',
      },
      {
        url: 'https://api.production.example.com',
        description: 'Production Server',
      },
    ],
    paths,
    components: {
      schemas,
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT Bearer token in the format: Bearer <token>',
        },
      },
    },
  };

  // Convert JSON to YAML string representation
  const yamlContent = jsonToYaml(openApiSpec);

  return {
    json: JSON.stringify(openApiSpec, null, 2),
    yaml: yamlContent,
    spec: openApiSpec,
  };
}

/**
 * Lightweight JSON to YAML serializer for zero-dependency portability.
 */
function jsonToYaml(obj, indent = 0) {
  const spaces = ' '.repeat(indent);
  if (obj === null || obj === undefined) return 'null\n';
  if (typeof obj === 'string') {
    if (obj.includes('\n') || obj.includes(':') || obj.includes('"') || obj.includes('#')) {
      return `"${obj.replace(/"/g, '\\"')}"\n`;
    }
    return `${obj}\n`;
  }
  if (typeof obj === 'number' || typeof obj === 'boolean') {
    return `${obj}\n`;
  }
  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]\n';
    let result = '\n';
    obj.forEach((item) => {
      const itemStr = jsonToYaml(item, indent + 2);
      result += `${spaces}- ${itemStr.trimStart()}`;
    });
    return result;
  }
  if (typeof obj === 'object') {
    const keys = Object.keys(obj);
    if (keys.length === 0) return '{}\n';
    let result = indent === 0 ? '' : '\n';
    keys.forEach((key) => {
      const val = obj[key];
      const valStr = jsonToYaml(val, indent + 2);
      result += `${spaces}${key}:${valStr.startsWith('\n') ? valStr : ' ' + valStr}`;
    });
    return result;
  }
  return `${obj}\n`;
}

module.exports = {
  generateOpenApiSpec,
  jsonToYaml,
};
