import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import FacultyDashboard from './pages/FacultyDashboard';
import PublicFormPage from './pages/PublicFormPage';
import LoginPage from './components/auth/Login';
import RegisterPage from './components/auth/Register';
import Navbar from './components/shared/Navbar';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/form/:uniqueLinkId" element={<PublicFormPage />} />
              <Route path="/thank-you" element={<div className="text-center py-20"><h1 className="text-3xl font-bold">Thank You!</h1><p className="mt-4">Your response has been submitted.</p></div>} />

              {/* Faculty Protected Routes */}
              <Route path="/dashboard/*" element={
                <ProtectedRoute>
                  <FacultyDashboard />
                </ProtectedRoute>
              } />

              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
