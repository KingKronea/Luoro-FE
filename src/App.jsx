import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { I18nProvider } from '@/context/I18nContext';
import { AuthProvider } from '@/context/AuthContext';

// Pages
import Home from '@/pages/Home';
import Search from '@/pages/Search';
import PropertyDetail from '@/pages/PropertyDetail';
import Agencies from '@/pages/Agencies';
import AgencyDetail from '@/pages/AgencyDetail';
import AgencyDashboard from '@/pages/AgencyDashboard';
import Developers from '@/pages/Developers';
import DeveloperDetail from '@/pages/DeveloperDetail';
import ComplexDetail from '@/pages/ComplexDetail';
import AgentDetail from '@/pages/AgentDetail';
import Compare from '@/pages/Compare';
import ListProperty from '@/pages/ListProperty';
import Account from '@/pages/Account';
import Login from '@/pages/Auth/Login';
import Register from '@/pages/Auth/Register';
import ForgotPassword from '@/pages/Auth/ForgotPassword';
import ResetPassword from '@/pages/Auth/ResetPassword';
import Terms from '@/pages/Legal/Terms';
import Privacy from '@/pages/Legal/Privacy';
import GDPR from '@/pages/Legal/GDPR';
import Blog from '@/pages/Blog';
import BlogArticle from '@/pages/Blog/Article';
import Calculators from '@/pages/Calculators';
import Pricing from '@/pages/Pricing';
import Checkout from '@/pages/Checkout';
import FAQ from '@/pages/FAQ';
import Contact from '@/pages/Contact';
import About from '@/pages/About';
import Neighbourhood from '@/pages/Neighbourhood';
import ListComplex from '@/pages/ListComplex';

function RedirectToListProperty() {
  React.useEffect(() => {
    window.location.href = '/list-property.html';
  }, []);
  return null;
}

function OAuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  useEffect(() => {
    const token = params.get('token');
    if (token) localStorage.setItem('luoro_token', token);
    navigate('/account', { replace: true });
  }, []);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <I18nProvider>
          <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Main */}
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />

              {/* Property */}
              <Route path="/property/:id" element={<PropertyDetail />} />
              <Route path="/compare" element={<Compare />} />

              {/* Agencies */}
              <Route path="/agencies" element={<Agencies />} />
              <Route path="/agency/:id" element={<AgencyDetail />} />
              <Route path="/agency-dashboard" element={<AgencyDashboard />} />

              {/* Developers */}
              <Route path="/developers" element={<Developers />} />
              <Route path="/developer/:id" element={<DeveloperDetail />} />

              {/* Complex */}
              <Route path="/complex/:id" element={<ComplexDetail />} />

              {/* Agent */}
              <Route path="/agent/:id" element={<AgentDetail />} />

              {/* Neighbourhood */}
              <Route path="/neighbourhood/:name" element={<Neighbourhood />} />

              {/* List Property / Complex */}
              <Route path="/list-property" element={<RedirectToListProperty />} />
              <Route path="/list-complex" element={<ListComplex />} />

              {/* Account */}
              <Route path="/account" element={<Account />} />
              <Route path="/account/:tab" element={<Account />} />

              {/* Auth */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/auth/callback" element={<OAuthCallback />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Legal */}
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/gdpr" element={<GDPR />} />

              {/* Blog */}
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogArticle />} />

              {/* Tools & Info */}
              <Route path="/calculators" element={<Calculators />} />
              <Route path="/mortgage-calculator" element={<Navigate to="/calculators" replace />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          </AuthProvider>
        </I18nProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
}
