import {lazy, type ReactNode, Suspense} from 'react';
import {Navigate, Route, Routes} from 'react-router';

import {useAuth} from '../providers/AuthContext';
import {Loader} from '../../shared/components/loader/Loader.tsx';

const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    ADD_POST: '/addpost',
    FAVORITES: '/favorites',
    ABOUT_ME: '/about-me',
} as const;

const HomePage = lazy(
    () => import('../../pages/homePage/HomePage'),
);

const LoginPage = lazy(() => import('../../pages/loginPage/LoginPage'));

const AboutMePage = lazy(() => import('../../pages/aboutMePage/AboutMePage'));

const AddPostPage = lazy(() => import('../../pages/addPostPage/AddPostPage'));

const FavoritesPage = lazy(() => import('../../pages/favoritesPage/FavoritesPage'));

function Protected({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    return user ? children : <Navigate to={ROUTES.LOGIN} replace />;
}

export function AppRouter() {
    return (
        <Suspense fallback={<Loader />}>
            <Routes>
                <Route path={ROUTES.ADD_POST} element={<Protected><AddPostPage /></Protected>} />
                <Route path={ROUTES.FAVORITES} element={<Protected><FavoritesPage /></Protected>} />
                <Route path={ROUTES.ABOUT_ME} element={<Protected><AboutMePage /></Protected>} />
                <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                <Route path={ROUTES.HOME} element={<HomePage key="home" />} />
                <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
            </Routes>
        </Suspense>
    );
}