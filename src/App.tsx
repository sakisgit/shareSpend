
import AppContextProvider from "./contexts/AppContext";
import AppRouter from "./pages/AppRouter";
import Toaster from "./toast/Toaster";

function App() {
  return (
    <AppContextProvider>
      <AppRouter/>
      <Toaster/>
    </AppContextProvider>
  );
}

export default App;
