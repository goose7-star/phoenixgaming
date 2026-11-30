import { createBrowserRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppShell } from './components/shell/AppShell';
import { RouteError } from './components/shell/RouteError';
import { Spinner } from './components/ui';

const page = (load: () => Promise<{ default: React.ComponentType }>): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
});

function Boot() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Spinner />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    HydrateFallback: Boot,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, ...page(() => import('./pages/Home')) },
          { path: 'sign-in', ...page(() => import('./pages/SignIn')) },
          { path: 'join', ...page(() => import('./pages/Join')) },
          { path: 'u/:username', ...page(() => import('./pages/Profile')) },
          { path: 'settings', ...page(() => import('./pages/Settings')) },
          { path: '*', ...page(() => import('./pages/NotFound')) },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
