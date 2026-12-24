import { alpha, createTheme, type PaletteMode } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    app: {
      assistantAccent: string;
      assistantAccentDark: string;
      assistantSurface: string;
      assistantBorder: string;
      surfaceSubtle: string;
      borderSubtle: string;
      textMuted: string;
      statusSuccess: string;
      statusWarning: string;
      statusError: string;
    };
  }
  interface PaletteOptions {
    app?: {
      assistantAccent: string;
      assistantAccentDark: string;
      assistantSurface: string;
      assistantBorder: string;
      surfaceSubtle: string;
      borderSubtle: string;
      textMuted: string;
      statusSuccess: string;
      statusWarning: string;
      statusError: string;
    };
  }
}

export const createSixtifiTheme = (mode: PaletteMode) => {
  const isLight = mode === "light";

  const primaryMain = "#0091FF";
  const primaryDark = "#0073CC";
  const assistantAccent = isLight ? "#0D9488" : "#14B8A6";
  const assistantAccentDark = isLight ? "#0F766E" : "#0D9488";
  const assistantSurface = isLight ? "#F0FDFA" : alpha("#14B8A6", 0.12);
  const assistantBorder = isLight ? "#CCFBF1" : alpha("#14B8A6", 0.28);

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        dark: primaryDark,
      },
      secondary: {
        main: assistantAccent,
        dark: assistantAccentDark,
      },
      text: {
        primary: isLight ? "#101828" : "#F1F5F9",
        secondary: isLight ? "#475467" : "#94A3B8",
      },
      background: {
        default: isLight ? "#F5F7FA" : "#0F172A",
        paper: isLight ? "#FFFFFF" : "#1E293B",
      },
      divider: isLight ? "#EAECF0" : "#334155",
      app: {
        assistantAccent,
        assistantAccentDark,
        assistantSurface,
        assistantBorder,
        surfaceSubtle: isLight ? "#F8FAFC" : "#162032",
        borderSubtle: isLight ? "#EAECF0" : "#334155",
        textMuted: isLight ? "#667085" : "#94A3B8",
        statusSuccess: isLight ? "#059669" : "#34D399",
        statusWarning: isLight ? "#D97706" : "#FBBF24",
        statusError: isLight ? "#DC2626" : "#F87171",
      },
    },
    typography: {
      fontFamily: "var(--font-poppins), -apple-system, BlinkMacSystemFont, sans-serif",
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.015em" },
      h6: { fontWeight: 600, letterSpacing: "-0.01em" },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 7,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
            borderRadius: 6,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: primaryMain,
              boxShadow: `0 0 0 3px ${alpha(primaryMain, 0.14)}`,
            },
          },
        },
      },
    },
  });
};
