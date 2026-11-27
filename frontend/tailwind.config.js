
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sky: {
          DEFAULT: "#78BCEB",
          soft: "#D8EFFB",
          deep: "#429BD0",
          pale: "#EDF8FD",
        },
        butter: {
          DEFAULT: "#F8DF83",
          soft: "#FFF0BD",
          deep: "#D9B84E",
        },
        cream: "#FFF9EF",
        paper: "#FFFFFF",
        meadow: {
          DEFAULT: "#A9D8B5",
          soft: "#E0F2E4",
          deep: "#639C72",
        },
        choc: {
          DEFAULT: "#74513F",
          soft: "#E9D8C9",
          deep: "#50382D",
        },
        lav: {
          DEFAULT: "#C9B8EA",
          soft: "#EDE5FA",
          deep: "#9176BE",
        },
        bubble: {
          DEFAULT: "#F29AA5",
          soft: "#FCE1E4",
          deep: "#D76F7E",
        },
        coral: {
          DEFAULT: "#F29AA5",
          soft: "#FCE1E4",
          deep: "#D76F7E",
        },
        cocoa: "#35333B",
        ink: "#35333B",
        muted: "#8B8178",
        line: "#E9DFD2",
      },
      fontFamily: {
        head: ["Plus Jakarta Sans", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
        brand: ["Fredoka", "sans-serif"],
        display: ["Fredoka", "sans-serif"],
      },
      boxShadow: {
        sticker: "3px 4px 0 rgba(53, 51, 59, 0.12)",
        "sticker-blue": "4px 4px 0 #78BCEB",
        "sticker-yellow": "4px 4px 0 #D9B84E",
        "sticker-pink": "4px 4px 0 #D76F7E",
        soft: "0 8px 28px rgba(76, 61, 48, 0.07)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translateX(0) translateY(0)" },
          "50%": { transform: "translateX(18px) translateY(-5px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        drift: "drift 14s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
        pop: "pop 250ms ease-out both",
      },
    },
  },
  plugins: [],
};