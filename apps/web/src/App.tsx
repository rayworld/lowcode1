import { RouterProvider } from 'react-router';
import { router } from './router';
import { ToastContainer } from '@lowcode/ui';

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer />
    </>
  );
}
