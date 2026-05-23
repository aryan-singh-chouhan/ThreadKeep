import React, { lazy, Suspense, useMemo } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import SharedLayout from '../components/layout/SharedLayout';
import Loading from '../components/common/Loading';

// Optimized Chunking Splitting via React Lazy Declarations
const LoginView = lazy(() => import('../features/auth/LoginView'));
const DashboardView = lazy(() => import('../features/dashboard/DashboardView'));

// Dummy placeholders created inline to prevent system breakage until we generate respective feature views
const CustomerListView = lazy(() => import('../features/customers/CustomerListView'));
const CustomerProfileView = lazy(() => import('../features/customers/CustomerProfileView'));
const OrderListView = lazy(() => import('../features/orders/OrderListView'));
const WorkerListView = lazy(() => import('../features/workers/WorkerListView'));
const WorkerProfileView = lazy(() => import('../features/workers/WorkerProfileView'));

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<Loading />}>
        <LoginView />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <SharedLayout />,
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<Loading />}>
                <DashboardView />
              </Suspense>
            ),
          },
          {
            path: 'customers',
            element: (
              <Suspense fallback={<Loading />}>
                <CustomerListView />
              </Suspense>
            ),
          },
          {
            path: 'customers/:customerId',
            element: (
              <Suspense fallback={<Loading />}>
                <CustomerProfileView />
              </Suspense>
            ),
          },
          {
            path: 'orders',
            element: (
              <Suspense fallback={<Loading />}>
                <OrderListView />
              </Suspense>
            ),
          },
          {
            path: 'workers',
            element: (
              <Suspense fallback={<Loading />}>
                <WorkerListView />
              </Suspense>
            ),
          },
          {
            path: 'workers/:workerId',
            element: (
              <Suspense fallback={<Loading />}>
                <WorkerProfileView />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <div className="flex h-screen w-screen items-center justify-center font-semibold text-slate-500">404 - Page Not Found</div>,
  },
]);

export const AppRoutes = () => {
  const memoizedRouter = useMemo(() => router, []);

  return <RouterProvider router={memoizedRouter} />;
};