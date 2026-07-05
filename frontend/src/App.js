import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
import SearchPage from "@/pages/SearchPage";
import Bookmarks from "@/pages/Bookmarks";
import "@/index.css";

function App() {
  const [anonymous, setAnonymous] = useState(false);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing anonymous={anonymous} setAnonymous={setAnonymous} />} />
          <Route path="/search" element={<SearchPage anonymous={anonymous} setAnonymous={setAnonymous} />} />
          <Route path="/bookmarks" element={<Bookmarks anonymous={anonymous} setAnonymous={setAnonymous} />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" theme="light" />
    </div>
  );
}

export default App;
