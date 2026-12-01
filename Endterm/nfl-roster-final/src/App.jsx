import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import PlayersPage from './pages/PlayersPage';
import AddPlayer from './pages/AddPlayer';
import NotFound from './pages/NotFound';
//
import ProtectedRoute from './components/ProtectedRoute';
import TeamGate from './components/TeamGate';


//lazy-loaded pages
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const PlayerDetail = lazy(() => import('./pages/PlayerDetail'));
const Teams = lazy(() => import('./pages/Teams'));
const TeamDetail = lazy(() => import('./pages/TeamDetail'));
const Compare = lazy(() => import('./pages/Compare'));
const RandomPlayer = lazy(() => import('./pages/RandomPlayer'));

//new lazy imports
const Signup = lazy(() => import('./pages/Signup'));
const Profile = lazy(() => import('./pages/Profile'));
const Offline = lazy(() => import('./pages/Offline'));
const ChooseTeam = lazy(() => import('./pages/ChooseTeam'));
const Predictions = lazy(() => import('./pages/Predictions'));
const ScoutingList = lazy(() => import('./pages/ScoutingList'));
const ScoutingForm = lazy(() => import('./pages/ScoutingForm'));
const ScoutingDetail = lazy(() => import('./pages/ScoutingDetail'));
const Friends = lazy(() => import('./pages/Friends'));
const Watchlist = lazy(() => import('./pages/Watchlist'));

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="offline" element={<Offline />} />
        <Route path="about" element={<About />} />
        <Route path="players">
          <Route index element={<PlayersPage />} />
          <Route path="new" element={<AddPlayer />} />
          <Route path=":id" element={<PlayerDetail />} />
        </Route>
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />

        <Route path="choose-team" element={<ChooseTeam />} />

        {/* Only for logged in users. TeamGate sends users without a favorite team to /choose-team first. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<TeamGate />}>
            <Route path="profile" element={<Profile />} />
            <Route path="predictions" element={<Predictions />} />
          <Route path="friends" element={<Friends />} />
          <Route path="watchlist" element={<Watchlist />} />
            <Route path="scouting">
              <Route index element={<ScoutingList />} />
              <Route path="new" element={<ScoutingForm />} />
              <Route path=":id" element={<ScoutingDetail />} />
              <Route path=":id/edit" element={<ScoutingForm />} />
            </Route>
          </Route>
        </Route>

        <Route path="dashboard" element={<Dashboard />} />

        {/* these are the bonus routes i added: teams, teamDetail, Compare, randomPlayer, and the gif customized 404*/}
        <Route path="teams">
          <Route index element={<Teams />} />
          <Route path=":slug" element={<TeamDetail />} />
        </Route>
        <Route path="compare" element={<Compare />} />
        <Route path="random" element={<RandomPlayer />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
