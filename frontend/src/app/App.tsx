import { createHashRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AppShell } from './AppShell';
import { ConnectPage } from '@/pages/ConnectPage';
import { RecentMatchesPage } from '@/pages/RecentMatchesPage';
import { SavedReplaysPage } from '@/pages/SavedReplaysPage';
import { InjectorPage } from '@/pages/InjectorPage';
import { AutoArchivePage } from '@/pages/AutoArchivePage';
import { ConfigPage } from '@/pages/ConfigPage';
import { UpdateCheckPage } from '@/pages/UpdateCheckPage';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAgentRegistry, useMapRegistry } from '@/lib/queries';
import { RequireSessionGuard } from '@/components/RequireSessionGuard.tsx';
import { Toaster } from '@/components/ui/sonner';
import MatchDetailsPage from '@/pages/MatchDetailsPage.tsx';

const router = createHashRouter([
    {
        path: "/connect",
        element: <ConnectPage />,
    },
    ...(import.meta.env.DEV
        ? [{
            path: "/playground",
            lazy: async () => ({ Component: (await import('@/pages/PlaygroundPage')).PlaygroundPage }),
        }]
        : []),
    {
        element: <AppShell />,
        children: [
            {
                index: true,
                element: <Navigate to="/recent" replace />,
            },
            {
                path: "saved",
                element: <SavedReplaysPage />,
                handle: {
                    title: "Saved Replays",
                },
            },
            {
                path: "details/saved/:matchId",
                element: <MatchDetailsPage />,
                handle: {
                    title: "Match Details",
                },
            },
            {
                path: "recent",
                handle: {
                    title: "Recent Matches",
                },
                element: (
                    <RequireSessionGuard productId="valorant">
                        {() => <RecentMatchesPage />}
                    </RequireSessionGuard>
                ),
            },
            {
                path: "injector",
                handle: {
                    title: "Injector",
                },
                element: (
                    <RequireSessionGuard productId="valorant">
                        {() => <InjectorPage />}
                    </RequireSessionGuard>
                ),
            },
            {
                path: "auto-archive",
                element: <AutoArchivePage />,
                handle: {
                    title: "Auto Archive",
                },
            },
            {
                path: "config",
                element: <ConfigPage />,
                handle: {
                    title: "Configuration",
                },
            },
            {
                path: "update-check",
                element: <UpdateCheckPage />,
                handle: {
                    title: "Update Check",
                },
            },
            {
                path: "*",
                element: <Navigate to="/recent" replace />,
            },
        ],
    },
]);

export default function App() {
    useWebSocket();
    useMapRegistry();
    useAgentRegistry();

    return (
        <>
            <RouterProvider router={router} />
            <Toaster theme="dark" closeButton />
        </>
    );
}
