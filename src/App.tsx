import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Index from "./pages/Index";
import CRM from "./pages/CRM";
import Scraper from "./pages/Scraper";
import SpeedDial from "./pages/SpeedDial";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/app" element={<Index />} />
        <Route path="/app/crm" element={<CRM />} />
        <Route path="/app/scraper" element={<Scraper />} />
        <Route path="/app/speed-dial" element={<SpeedDial />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
