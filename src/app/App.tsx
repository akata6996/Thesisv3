import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ThemeProvider } from "./context/theme-context";
import { AppProvider } from "./context/app-context";

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <RouterProvider router={router} />
      </AppProvider>
    </ThemeProvider>
  );
}
