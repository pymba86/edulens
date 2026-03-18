import { existsSync } from 'node:fs'
import path from 'node:path'

import { serveStatic } from '@hono/node-server/serve-static'

export const getDistributionPath = (packagePath: string): string =>
  path.join('node_modules', '@edulens', packagePath, 'dist')

const webDistributionPath = getDistributionPath('web')

const isApiRequestPath = (requestPath: string) => requestPath === '/api' || requestPath.startsWith('/api/')

export const hasBuiltWebApp = () => existsSync(webDistributionPath)

export const isWebAssetRequest = (requestPath: string) => requestPath !== '/' && path.extname(requestPath) !== ''

export const shouldServeBuiltWebRequest = (method: string, requestPath: string) =>
  !isApiRequestPath(requestPath) && (method === 'GET' || method === 'HEAD')

export const createBuiltWebHandlers = () => ({
  serveWebAsset: serveStatic({
    root: webDistributionPath,
  }),
  serveWebIndex: serveStatic({
    root: webDistributionPath,
    path: 'index.html',
  }),
})
