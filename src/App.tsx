import React, { FunctionComponent } from "react";
import { HashRouter } from "react-router-dom";

import { AppProvider } from "contexts/AppContext";
import { QueryProvider } from "infrastructure/services/QueryProvider";
import { ToastProvider } from "infrastructure/services/ToastProvider";
import { RouterProvider } from "routing/RouterProvider";
import { ThemeProvider } from "theme/ThemeProvider";

const App: FunctionComponent = () => {
  return (
    <HashRouter>
      <QueryProvider>
        <ThemeProvider>
          <ToastProvider />
          <AppProvider>
            <RouterProvider />
          </AppProvider>
        </ThemeProvider>
      </QueryProvider>
    </HashRouter>
  );
};

export default App;
