import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Home } from "./components/Home";
import { About } from "./components/About";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Dashboard } from "./components/Dashboard";
import { OnboardingFlow } from "./components/onboarding/OnboardingFlow";
import { MainLayout } from "./components/MainLayout";
import { HomePage } from "./components/HomePage";
import { Connect } from "./components/Connect";
import { Career } from "./components/Career";
import { Resources } from "./components/Resources";
import { Inbox } from "./components/Inbox";
import { Coaches } from "./components/Coaches";
import { Events } from "./components/Events";
import { Faculty } from "./components/Faculty";
import { Cards } from "./components/Cards";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "login", Component: Login },
      { path: "signup", Component: Signup },
      { path: "dashboard", Component: Dashboard },
    ],
  },
  {
    path: "/onboarding",
    Component: OnboardingFlow,
  },
  {
    // Public (no login) so it can be shown and printed at events
    path: "/cards",
    Component: Cards,
  },
  {
    path: "/",
    Component: MainLayout,
    children: [
      { index: true, path: "connect", Component: Connect }, // Connect is now the default
      { path: "home", Component: HomePage },
      { path: "career", Component: Career },
      { path: "resources", Component: Resources },
      { path: "faculty", Component: Faculty },
      { path: "inbox", Component: Inbox },
      { path: "coaches", Component: Coaches },
      { path: "events", Component: Events },
      { path: "player-cards", element: <Cards embedded /> },
    ],
  },
]);