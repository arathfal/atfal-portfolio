import { createRootRouteWithContext, redirect } from '@tanstack/react-router'
import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'
import { RootDocument, isLoginPath } from '@/components/layouts/root-document'
import { getSession } from '@/server/auth/auth.functions'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: async ({ location: { pathname } }) => {
    if (isLoginPath(pathname) || pathname.startsWith('/api/')) return

    const { authenticated } = await getSession()
    if (!authenticated) {
      throw redirect({ to: '/login', replace: true })
    }
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Aradea Atfal Risdianto - CMS',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        href: '/images/Black%20Logo.png',
        type: 'image/png',
      },
    ],
  }),
  shellComponent: RootDocument,
})
