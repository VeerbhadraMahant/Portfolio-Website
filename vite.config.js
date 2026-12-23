import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as content from './src/data/content.js'
import { renderAgentPage } from './src/agentPage.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'agent-page',
      transformIndexHtml: (html) => html.replace('<!--agent-content-->', () => renderAgentPage(content)),
    },
  ],
  build: { rollupOptions: { input: ['index.html', 'agent/index.html'] } },
})
