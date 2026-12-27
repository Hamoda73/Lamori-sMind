import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './layouts/ProtectedRoute'
import { AppLayout } from './layouts/AppLayout'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { HomePage } from './pages/HomePage'
import { JournalPage } from './pages/JournalPage'
import { LoginPage } from './pages/LoginPage'
import { MorePage } from './pages/MorePage'
import { MoreSectionPage } from './pages/MoreSectionPage'
import { MyDayPage } from './pages/MyDayPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SignupPage } from './pages/SignupPage'
import { LettersPage } from './pages/LettersPage'
import { BreathePage } from './pages/BreathePage'
import { NotificationsPage } from './components/Notifications'
import { TalkPage } from './pages/TalkPage'
import { NeedsPage } from './pages/NeedsPage'
import { InboxPage } from './pages/InboxPage'
import { ManualPage } from './pages/ManualPage'
import { RepairPage } from './pages/RepairPage'
import { QuestionPage } from './pages/QuestionPage'
import { WeeklyPage } from './pages/WeeklyPage'
import { DateJarPage } from './pages/DateJarPage'
import { PlansPage } from './pages/PlansPage'
import './App.css'
import { PushToggle } from './components/PushToggle'
import { useHeartbeat } from './hooks/useHeartbeat'

function App() {
  useHeartbeat()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="my-day" element={<MyDayPage />} />
          <Route path="journal" element={<JournalPage />} />
          <Route path="letters" element={<LettersPage />} />
          <Route path="breathe" element={<BreathePage />} />
          <Route path="notifications" element={<><PushToggle /><NotificationsPage /></>} />

          <Route path="talk" element={<TalkPage />} />
          <Route path="talk/needs" element={<NeedsPage />} />
          <Route path="talk/inbox" element={<InboxPage />} />
          <Route path="talk/manual" element={<ManualPage />} />
          <Route path="talk/repair" element={<RepairPage />} />
          <Route path="talk/question" element={<QuestionPage />} />
          <Route path="talk/weekly" element={<WeeklyPage />} />
          <Route path="talk/dates" element={<DateJarPage />} />

          <Route path="plans" element={<PlansPage />} />
          <Route path="more" element={<MorePage />} />
          <Route path="more/:section" element={<MoreSectionPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App