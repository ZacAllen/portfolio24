"use client";
import React, { useContext, useLayoutEffect } from "react";
import { MarginContext } from "@/utils/helpers/MarginContext";
import Projects from "./subpages/Projects";
import Landing from "./subpages/Landing";
import Tools from "./subpages/Tools";

const Home = () => {
  const [, setMargins] = useContext(MarginContext);
  useLayoutEffect(() => {
    setMargins({ edges: 1, center: 10 });
  }, []);

  return (
    <>
      <div>
        <Landing />
      </div>
      <div>
        <Tools />
      </div>
      <div>
        <Projects />
      </div>
    </>
  );
};

export default Home;
