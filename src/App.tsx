import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import routes from './routes';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { NotificationCenter } from '@/components/emergency/NotificationCenter';
import { RealTimeAlertManager } from '@/components/emergency/RealTimeAlertManager';

const App = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Routes>
            {routes.map((route, index) => (
              <Route
                key={index}
                path={route.path}
                element={route.element}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <Toaster />
        <NotificationCenter />
        <RealTimeAlertManager />
      </div>
    </Router>
  );
};

export default App;
