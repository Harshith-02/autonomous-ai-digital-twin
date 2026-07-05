/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#020617",       // deep dark navy
          panel: "#0b1529",    // semi-trans slate-blue
          border: "#1e293b",   // classic slate border
          glow: "#06b6d4",     // cyan glow
          emerald: "#10b981",  // green
          amber: "#f59e0b",    // amber
          red: "#ef4444",      // red
          purple: "#8b5cf6"    // purple
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 10px rgba(6, 182, 212, 0.4)',
        'glow-emerald': '0 0 10px rgba(16, 185, 129, 0.4)',
        'glow-red': '0 0 10px rgba(239, 68, 68, 0.4)',
        'glow-purple': '0 0 10px rgba(139, 92, 246, 0.4)',
      }
    },
  },
  plugins: [],
}
