import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import NavBar from "./pages/NavBar";
import HomePage from "./pages/HomePage";
import TodoPage from "./pages/TodoPage";
import MetricsPage from "./pages/MetricsPage";

const ROUTES = {
  "/": HomePage,
  "/todos": TodoPage,
  "/metrics": MetricsPage,
};

// Reads the current page from the URL hash, e.g. "#/todos" -> "/todos"
function getPath() {
  const path = window.location.hash.replace(/^#/, "");
  return ROUTES[path] ? path : "/";
}

export default function App() {
  const [path, setPath] = useState(getPath);

  useEffect(() => {
    const onHashChange = () => setPath(getPath());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const Page = ROUTES[path];

  return (
    <Provider store={store}>
      <NavBar current={path} />
      <Page />
    </Provider>
  );
}
