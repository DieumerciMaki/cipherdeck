import "../style.css";

export const metadata = {
  title: "Cipherdeck · Developer tools",
  description: "Local developer tools for encoding, inspecting JSON and checking browser support.",
  referrer: "no-referrer",
};

export const viewport = { themeColor: "#0c0e10" };

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
