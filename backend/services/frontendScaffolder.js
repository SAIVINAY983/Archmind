/**
 * Generates frontend project scaffolding (React + Vite)
 * consistent with the approved architecture and API specifications.
 */

function generateFrontendScaffold(architecture, options = {}) {
  const files = [];
  const apis = architecture?.apis || [];

  // 1. package.json
  const packageJson = {
    name: 'archmind-frontend',
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      preview: 'vite preview',
    },
    dependencies: {
      axios: '^1.6.8',
      react: '^18.3.1',
      'react-dom': '^18.3.1',
      'react-router-dom': '^6.23.0',
      'lucide-react': '^0.378.0',
    },
    devDependencies: {
      '@vitejs/plugin-react': '^4.2.1',
      autoprefixer: '^10.4.19',
      postcss: '^8.4.38',
      tailwindcss: '^3.4.3',
      vite: '^5.2.11',
    },
  };

  files.push({
    path: 'frontend/package.json',
    name: 'package.json',
    language: 'json',
    category: 'frontend',
    content: JSON.stringify(packageJson, null, 2),
  });

  // 2. vite.config.js
  const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
`;

  files.push({
    path: 'frontend/vite.config.js',
    name: 'vite.config.js',
    language: 'javascript',
    category: 'frontend',
    content: viteConfig,
  });

  // 3. .env.example
  files.push({
    path: 'frontend/.env.example',
    name: '.env.example',
    language: 'plaintext',
    category: 'config',
    content: `VITE_API_BASE_URL=http://localhost:5000/api\n`,
  });

  // 4. src/services/apiClient.js
  const apiClientCode = `import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatic Bearer Token Interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = \`Bearer \${token}\`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
`;

  files.push({
    path: 'frontend/src/services/apiClient.js',
    name: 'apiClient.js',
    language: 'javascript',
    category: 'frontend',
    content: apiClientCode,
  });

  // 5. src/context/AuthContext.jsx
  const authContextCode = `import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('auth_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // Mock session restoration
      setUser({ name: 'Engineer', email: 'user@example.com' });
    }
    setLoading(false);
  }, [token]);

  const login = (authToken, userData) => {
    localStorage.setItem('auth_token', authToken);
    setToken(authToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
`;

  files.push({
    path: 'frontend/src/context/AuthContext.jsx',
    name: 'AuthContext.jsx',
    language: 'javascript',
    category: 'frontend',
    content: authContextCode,
  });

  // 6. src/App.jsx & Routing
  const appCode = `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex justify-between items-center text-white text-sm">
      <Link to="/" className="font-bold text-sky-400">Application Dashboard</Link>
      <div>
        {user ? (
          <button onClick={logout} className="px-3 py-1 bg-red-600/80 rounded hover:bg-red-500">Logout</button>
        ) : (
          <span className="text-slate-400">Guest Mode</span>
        )}
      </div>
    </nav>
  );
}

function HomePage() {
  return (
    <div className="p-8 max-w-4xl mx-auto text-slate-100">
      <h1 className="text-2xl font-bold mb-4">Welcome to your Application</h1>
      <p className="text-slate-400 mb-6">Scaffolded and wired to your backend API specification.</p>
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
        <h2 className="text-sm font-semibold text-sky-300 mb-2">Connected Endpoints:</h2>
        <ul className="text-xs space-y-1 text-slate-300">
${apis.slice(0, 5).map((a) => `          <li>• <span className="font-mono text-emerald-400">${a.method}</span> ${a.path}</li>`).join('\n')}
        </ul>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
`;

  files.push({
    path: 'frontend/src/App.jsx',
    name: 'App.jsx',
    language: 'javascript',
    category: 'frontend',
    content: appCode,
  });

  return files;
}

module.exports = {
  generateFrontendScaffold,
};
