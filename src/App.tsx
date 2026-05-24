import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useEffect } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import { WebSocketProvider } from "./contexts/WebSocketContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import LandingPage from "./components/landing-page";
import AuthPage from "./components/auth/AuthPage";
import OnboardingPage from "./components/onboarding-page";
import MainLayout from "./components/main-layout";
import RoomsPage from "./components/rooms-page";
import RoomView from "./components/room-view-new";
import PasteView from "./components/paste-view-new";
import ThreadView from "./components/thread-view";
import DashboardPage from "./components/dashboard-page";
import DiscussionRoomView from "./components/discussions/DiscussionRoomView";
import GlobalRoomChat from "./components/global-room-chat";
import FullscreenComposerPage from "./components/fullscreen-composer-page";
import UserAgreementModal from "./components/auth/UserAgreementModal";
import SEO from "./components/shared/SEO";

// Inner App component that uses AppContext
function AppRoutes() {
  const {
    isAuthenticated,
    needsOnboarding,
    showUserAgreement,
    login,
    logout,
    acceptUserAgreement,
  } = useApp();

  return (
    <>
      {/* SEO - Global */}
      <SEO />

      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/auth"
            element={
              isAuthenticated ? (
                <Navigate to="/rooms" />
              ) : (
                <AuthPage onAuth={login} />
              )
            }
          />
          <Route
            path="/onboarding"
            element={
              isAuthenticated && needsOnboarding ? (
                <OnboardingPage />
              ) : (
                <Navigate to="/rooms" />
              )
            }
          />
          <Route
            path="/*"
            element={
              !isAuthenticated ? (
                <Navigate to="/auth" />
              ) : needsOnboarding ? (
                <Navigate to="/onboarding" />
              ) : (
                <MainLayout onLogout={logout}>
                  <Routes>
                    <Route
                      path="/rooms"
                      element={<RoomsPage />}
                    />
                    <Route
                      path="/room/:roomId"
                      element={<RoomView />}
                    />
                    <Route
                      path="/room/:roomId/discussion/:discussionId"
                      element={<DiscussionRoomView />}
                    />
                    <Route
                      path="/room/:roomId/paste/:pasteId"
                      element={<PasteView />}
                    />
                    <Route
                      path="/room/:roomId/paste/:pasteId/thread/:commentId"
                      element={<ThreadView />}
                    />
                    <Route
                      path="/global-room/:roomId"
                      element={<GlobalRoomChat />}
                    />
                    <Route
                      path="/dashboard"
                      element={<DashboardPage />}
                    />
                    <Route
                      path="*"
                      element={<Navigate to="/rooms" />}
                    />
                  </Routes>
                </MainLayout>
              )
            }
          />
        </Routes>
      </Router>

      {/* User Agreement Modal - Must accept before using app */}
      {showUserAgreement && (
        <UserAgreementModal onAccept={acceptUserAgreement} />
      )}
    </>
  );
}

export default function App() {
  useEffect(() => {
    // Load KaTeX CSS from CDN
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css";
    link.integrity =
      "sha384-n8MVd4RsNIU0tAv4ct0nTaAbDJwPJzDEaqSD1odI+WdtXRGWt2kTvGFasHpSy3SV";
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);

    // Load KaTeX JavaScript from CDN
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js";
    script.integrity =
      "sha384-XjKyOOlGwcjNTAIQHIpgOno0Hl1YQqzUOEleOLALmuqehneUG+vnGctmUb0ZY0l8";
    script.crossOrigin = "anonymous";
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <WebSocketProvider>
            <AppRoutes />
          </WebSocketProvider>
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}