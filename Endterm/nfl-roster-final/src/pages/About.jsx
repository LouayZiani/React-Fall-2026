import useDocumentTitle from '../hooks/useDocumentTitle';

const routes = [
  ['/', 'Home: your favorite team, its next game and a live countdown'],
  ['/players', 'Player list: search, 5 filters, sorting, pagination, page size'],
  ['/players/:id', 'Player details, plus your private reports on that player'],
  ['/players/new', 'Add a player'],
  ['/teams and /teams/:slug', 'All teams and one team roster'],
  ['/dashboard', 'League statistics that react to your filters'],
  ['/compare and /random', 'Head-to-head comparison and a random player'],
  ['/login and /signup', 'Firebase authentication'],
  ['/choose-team', 'Pick your favorite team (logos from ESPN)'],
  ['/profile', 'Private: your team, coins, record and activity'],
  ['/predictions', 'Private: pick winners of upcoming games with virtual coins'],
  ['/scouting, /scouting/new, /scouting/:id', 'Private: scouting reports (create, read, update, delete)'],
  ['/offline', 'Offline page'],
];

function About() {
  useDocumentTitle('About');
  return (
    <article className="prose">
      <h1>About NFL roster</h1>
      <p>
        A single page app for browsing NFL players and following your team. It started as my React midterm and grew
        through the routing, Firebase and Redux Toolkit labs into this end-term project.
      </p>
      <h2>Data</h2>
      <p>
        <strong>Players</strong> come from the public nflverse roster dataset, served by a simulated API (Promises, random delays,
        occasional failures) that does the searching, filtering, sorting and pagination.{' '}
        <strong>Team logos, schedules and final scores</strong> come from ESPN's public API.{' '}
        <strong>Your private data</strong> (favorite team, scouting reports, predictions, coins) is stored per user in Firestore.
      </p>
      <h2>Virtual coins</h2>
      <p>The predictions game uses virtual coins only. There is no real money anywhere in this app.</p>
      <h2>Built with</h2>
      <p>
        React, React Router, Redux Toolkit, Firebase Authentication and Firestore, a hand-written service worker, and Vite.
      </p>
      <h2>Pages</h2>
      <dl className="route-list">
        {routes.map(([path, text]) => (
          <div key={path}>
            <dt>{path}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default About;
