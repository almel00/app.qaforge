import { useEffect } from "react";

export default function LandingPage({ onGetStarted }) {
  useEffect(() => {
    const handleMessage = (event) => {
      if (event?.data?.type === "qaforge:start") {
        onGetStarted();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onGetStarted]);

  return (
    <iframe
      title="QAForge Landing"
      src="/qaforge-landing.html"
      style={{ border: "none", width: "100%", height: "100dvh", display: "block", background: "#fff" }}
    />
  );
}
