import Projects from "./subpages/Projects";
import Landing from "./subpages/Landing";
import Tools from "./subpages/Tools";

const Home = () => (
  <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
    <Landing />
    <Tools />
    <Projects />
  </div>
);

export default Home;
