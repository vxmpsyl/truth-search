import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
import SearchPage from "@/pages/SearchPage";
import Bookmarks from "@/pages/Bookmarks";
import NewTab from "@/pages/NewTab";
import { SettingsProvider } from "@/lib/settings";
import "@/index.css";

function App() {
  return (
    <SettingsProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/newtab" element={<NewTab />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="bottom-right" theme="light" />
      </div>
    </SettingsProvider>
  );
}

export default App;
