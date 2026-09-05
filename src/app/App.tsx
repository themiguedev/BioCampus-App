import { useState } from "react";
import { RouterProvider } from "react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "./components/ui/sonner";
import { router } from "./routes";
import { SplashScreen } from "./components/SplashScreen";
import { Onboarding } from "./components/Onboarding";

type Stage = "splash" | "onboarding" | "app";

function getInitialStage(): Stage {
  // Always show splash; onboarding only first time
  return "splash";
}

export default function App() {
  const [stage, setStage] = useState<Stage>(getInitialStage);

  const handleSplashDone = () => {
    const done = localStorage.getItem("biocampus-onboarding-done");
    setStage(done ? "app" : "onboarding");
  };

  const handleOnboardingDone = () => {
    setStage("app");
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      {stage === "splash" && <SplashScreen onDone={handleSplashDone} />}
      {stage === "onboarding" && <Onboarding onDone={handleOnboardingDone} />}
      {stage === "app" && (
        <>
          <RouterProvider router={router} />
          <Toaster position="top-center" />
        </>
      )}
    </ThemeProvider>
  );
}
