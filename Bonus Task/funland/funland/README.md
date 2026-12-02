# Funland | BUT IT WAS FOGGY.

“He wouldn't be the GOAT if it wasn't foggy.” BUT IT WAS. Funland is a silly interactive Rudolph meme playground about the most unnecessary debate on the internet. It has big meme lettering, lime and lilac panels, ridiculous reindeer allegations, and a nose you can actually boop.

## Play

- **The Agenda** explains the joke through four clickable scenes, including what GOAT and “fog merchant” mean. Hit the big BUT IT WAS button, then explore the fog lab.
- **The Fog Merchant Lab** has three sliders. Fog changes the scene and everyone’s visibility. Nose power changes Rudolph’s glow, nose size and visibility advantage. Hater volume changes the size and wording of the complaints. Bench Rudolph and watch the sleigh lose his visibility boost. Boop his nose and scan for nonexistent weaknesses.
- **The Comment Section Simulator** cycles through five hater takes. Deploy the agenda to reveal each comeback.
- **The Passengers** lets you reorder all nine reindeer, read their strengths and weaknesses, and reset the ranking.
- **Fog Run** is a twelve-checkpoint game. Choose Rudolph or Dasher and pick lanes with buttons or keys **1**, **2**, and **3**. Compare your session records.
- **Fan Club** stores your ballot, ranking and best flight in this browser. With Firebase configured, sign in to save or load a private cloud card.

The lab uses deliberately invented game stats. Visibility starts at 100 minus fog. Rudolph adds fog times nose power divided by 100, rounded to the nearest point. The sleigh uses Rudolph’s visibility while he leads, and the other reindeer’s visibility while he is benched. Hater volume only changes the complaints. At zero fog, everyone sees equally well. That is the setup for the joke.

## React concepts

| Concept | Implementation |
| --- | --- |
| Rendering and local state | Sliders, weather scene, nose glow, bench toggle, meme chapters, comebacks, boops, ballot, game and account views |
| Redux Toolkit | Shared ballot, roster data, ranking and flight record through slices and selectors |
| Async React | A Redux async thunk fetches the roster with loading, error and retry states. Firebase operations show pending and error states. |
| Effects | Initial roster fetch, connection and installation listeners, keyboard input, route scroll, and Firebase auth subscription |
| Routing | React Router hash routes under the GitHub Pages project base |
| Authentication | Firebase email/password signup, sign-in, sign-out and password reset |
| Firestore | Explicit save/load for a private fan card with owner-only access and validated fields |
| PWA | Manifest, install icons and a versioned service worker cache for guest use after the first successful production visit |

## Run locally

Use Node 22 or newer.

```bash
npm install
npm test
npm run dev
```

Open the URL printed by Vite, under `/funland/`. To test PWA installation and offline behavior locally, run `npm run build` followed by `npm run preview`. Load it online once before testing an offline reload. Cloud sign-in and sync require a connection.

## Enable the Firebase fan club

1. Register a Web app in your Firebase project. Copy its public Web configuration into a local `.env.local` using `.env.example` as the template.
2. Enable **Authentication → Sign-in method → Email/Password**. Add `louayziani.github.io` under **Authentication → Settings → Authorized domains** for the intended Pages destination. Add `localhost` if needed for local development.
3. Create a Cloud Firestore database. In a dedicated project, paste `firestore.rules` into **Firestore Database → Rules** and publish. For an existing app, merge the `fanCards` match block into its rules instead.
4. On GitHub, add the four environment variable names from `.env.example` as **repository variables** under **Settings → Secrets and variables → Actions → Variables**. The Pages workflow reads them at build time.

These are public client settings. Do not put a service account key or Firebase Admin credentials into the repository.

## Deployment

The included GitHub Actions workflow tests, builds and publishes the project when changes are pushed to `main`. Create a repository named `funland` under `LouayZiani` and choose **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. Push the source to `main` or run **Deploy Funland** manually after enabling Pages.

- Intended repository: https://github.com/LouayZiani/funland
- Intended Pages address: https://louayziani.github.io/funland/

## Exact AI prompt

```text
For the following task reqs: Bonus Task. AI only project
Instructions
Generate completely new React application with AI.
Requirements: Project idea has to be original, fun and as non-basic as possible. The application must be fully functional, interactive, visually appealing, responsive and deployed.
Submission:
Deployed application link
Github link with
your project code
Readme file with your project idea description and your exact prompt
You don't have to defend this task, you will receive your point if all requirements are met.
However I may grade +1 bonus point to selected projects that are particularly creative, fun, or impressive.
My work

I need you to implement this whole task in React using JS. implement all the main concepts we covered spanning from async react, handling rendering and state and even using Redux for state management, use effects if necessary, handle React routing, handle authentication with firebase, here r the firebase details You would need, send me the firebase rules to paste in the console if needed, use react toolkit and use the concept to create a PWA. the design needs to be human-looking avoid using the same AI-ey designs, and make it as interactive and fun and silly as possible. The app would be "is Rudolph the GOAT reindeer?" and it would be related to that based on the popular meme of rudolph being called a fog merchant and everything related. Maybe it would include his strengths (obviously his big aah red nose) and weaknesses (none), and would rank the other reindeers (who are carried by him obviously). Anyways it should be silly like this, interactive and creative enough.

generate zipped file of the whole project, and make the deployment link at /funland/ the repo inside .LouayZiani.
```

## Exact follow-up prompt for the redesign

```text
You are using a lot of "Times new roman" words here. it should be an informal fun silly web app. it should include brainrot and the meme about rudolph and how he wouldnt have be the goat if it wasn't foggy. but IT WAS. it should explain the meme to someone who never saw it before. it should be silly and not generic like u jst generated.

it should be super interactive, include sliders (or smth similar) to show the power or strengths or smth else
```

## Current verification and setup status

JavaScript and JSX syntax checks passed, and the two flight-game logic tests passed. Dependency installation was blocked by unavailable npm network access in the development environment, so a full Vite build, browser interaction check and PWA installation check are pending. Firebase configuration was not supplied, so cloud authentication and Firestore integration remain unverified. GitHub publication is pending account access. The deployment URLs above are intended destinations.
