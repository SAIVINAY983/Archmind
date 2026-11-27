import axios from 'axios';

// Normalize API baseURL for both local dev and production cloud deployments
const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl || envUrl.trim() === '') {
    return '/api';
  }
  let cleanUrl = envUrl.trim().replace(/\/+$/, '');
  // If the user provided a root domain (e.g., https://archmind.onrender.com), append /api
  if (!cleanUrl.endsWith('/api')) {
    cleanUrl = `${cleanUrl}/api`;
  }
  return cleanUrl;
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 120000, // 2-minute timeout for deep AI architecture synthesis
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If backend returns 401 Unauthorized and user is on a protected route, clear stale token
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/signup' && currentPath !== '/') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

export const generateAPI = {
  create: (prompt) => api.post('/generate', { prompt }),
  getHistory: () => api.get('/generate/history'),
};

export const architectureAPI = {
  // Phase 1 Endpoints
  analyzeRequirements: (prompt) => api.post('/architecture/analyze-requirements', { prompt }),
  generate: (prompt, analyzedRequirements = null) =>
    api.post('/architecture/generate', { prompt, analyzedRequirements }),
  validate: (architecture, analyzedRequirements = null) =>
    api.post('/architecture/validate', { architecture, analyzedRequirements }),
  score: (architecture, validation = null, analyzedRequirements = null) =>
    api.post('/architecture/score', { architecture, validation, analyzedRequirements }),
  alternatives: (prompt, analyzedRequirements = null, generationId = null) =>
    api.post('/architecture/alternatives', { prompt, analyzedRequirements, generationId }),
  getProvidersStatus: () => api.get('/architecture/providers/status'),

  // Phase 2 Endpoints
  updateCanvas: (generationId, { nodes, edges, hldComponents }) =>
    api.put(`/architecture/${generationId}/canvas`, { nodes, edges, hldComponents }),
  createVersion: (generationId, { name, architecture, notes }) =>
    api.post(`/architecture/${generationId}/versions`, { name, architecture, notes }),
  listVersions: (generationId) =>
    api.get(`/architecture/${generationId}/versions`),
  getVersion: (generationId, versionId) =>
    api.get(`/architecture/${generationId}/versions/${versionId}`),
  restoreVersion: (generationId, versionId) =>
    api.post(`/architecture/${generationId}/restore/${versionId}`),
  improveComponent: (generationId, payload) =>
    api.post(`/architecture/${generationId}/improve-component`, payload),
};

export const assistantAPI = {
  // Phase 3 Endpoints
  createConversation: (generationId, title) =>
    api.post('/assistant/conversations', { generationId, title }),
  listConversations: (generationId) =>
    api.get('/assistant/conversations', { params: { generationId } }),
  getConversation: (conversationId) =>
    api.get(`/assistant/conversations/${conversationId}`),
  deleteConversation: (conversationId) =>
    api.delete(`/assistant/conversations/${conversationId}`),
  chat: (payload) =>
    api.post('/assistant/chat', payload),
  analyzeImpact: (payload) =>
    api.post('/assistant/analyze-impact', payload),
  proposeModification: (payload) =>
    api.post('/assistant/propose-modification', payload),
  applyModification: (payload) =>
    api.post('/assistant/apply-modification', payload),
  recommendTechnology: (payload) =>
    api.post('/assistant/recommend-technology', payload),
  analyzeBottlenecks: (payload) =>
    api.post('/assistant/analyze-bottlenecks', payload),
  reviewSecurity: (payload) =>
    api.post('/assistant/security-review', payload),
};

export const developerAPI = {
  // Phase 4 Endpoints
  getArtifacts: (generationId) =>
    api.get(`/developer/artifacts/${generationId}`),
  generateAll: (generationId) =>
    api.post(`/developer/artifacts/${generationId}/generate-all`),
  regenerateFile: (generationId, filePath) =>
    api.post(`/developer/artifacts/${generationId}/regenerate-file`, { filePath }),
  exportZip: (generationId) =>
    api.post(`/developer/artifacts/${generationId}/export`, {}, { responseType: 'blob' }),
  getOpenApi: (generationId) =>
    api.post('/developer/openapi', { generationId }),
  getDatabaseScripts: (generationId, dialect) =>
    api.post('/developer/database-scripts', { generationId, dialect }),
  getDocker: (generationId) =>
    api.post('/developer/docker', { generationId }),
  getReadme: (generationId) =>
    api.post('/developer/readme', { generationId }),
  getAdr: (generationId) =>
    api.post('/developer/adr', { generationId }),
};

export const cloudAPI = {
  // Phase 5 Cloud Intelligence Endpoints
  mapServices: (payload) => api.post('/cloud/map-services', payload),
  generateArchitecture: (payload) => api.post('/cloud/generate-architecture', payload),
  estimateCost: (payload) => api.post('/cloud/estimate-cost', payload),
  compareProviders: (payload) => api.post('/cloud/compare-providers', payload),
  generateTerraform: (payload) => api.post('/cloud/generate-terraform', payload),
  getDeploymentPlan: (payload) => api.post('/cloud/deployment-plan', payload),
  getSecurityAnalysis: (payload) => api.post('/cloud/security-analysis', payload),
  getScalabilityAnalysis: (payload) => api.post('/cloud/scalability-analysis', payload),
  getPricingMetadata: (params) => api.get('/cloud/pricing/metadata', { params }),
  export: (payload, responseType = 'json') =>
    api.post('/cloud/export', payload, { responseType }),
  getSavedArchitecture: (generationId, provider) =>
    api.get(`/cloud/${generationId}`, { params: { provider } }),
  saveArchitecture: (generationId, payload) =>
    api.post(`/cloud/${generationId}/save`, payload),
};

export default api;
