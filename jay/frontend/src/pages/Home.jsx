import Quiz from "../components/Quiz.jsx";
import Login from "../components/Login.jsx";
import Register from "../components/Register.jsx";
import Leaderboard from "../components/Leaderboard.jsx";
import Attempts from "../components/Attempts.jsx";

export default function Home() {
  return (
    <main>
      <h1>Quiz Game (player)</h1>
      <p>Wire auth, quiz flow, and leaderboard here.</p>
      <Login />
      <Register />
      <Quiz />
      <Attempts />
      <Leaderboard />
    </main>
  );
}
