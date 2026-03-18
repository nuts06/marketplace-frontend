import { Suspense } from "react";
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Loader2 } from "lucide-react";
import "./App.css";
import { routes } from "./routes";

const router = createBrowserRouter(routes);

function LoadingSpinner() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Loader2 className="size-8 animate-spin text-primary" />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Suspense fallback={<LoadingSpinner />}>
          <RouterProvider router={router} />
        </Suspense>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
