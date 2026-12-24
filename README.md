# Sixtifi Support Assistant

A Next.js + Material UI HRMS Support Assistant application featuring an interactive assistant panel, guided troubleshooting flows, help center article reader, ticket escalation dialog, agent console, and demo scenario controls.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the development server (port `4400`):

```bash
pnpm dev
```

Open [http://localhost:4400](http://localhost:4400) in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server on port `4400` |
| `pnpm build` | Build the production bundle |
| `pnpm start` | Start the production server on port `4400` |
| `pnpm lint` | Run ESLint |
| `pnpm check:types` | Run TypeScript type checking (`tsc --noEmit`) |

## Project Structure

- `src/app/` — Next.js App Router layout, page, and providers
- `src/components/` — UI components (`Assistant`, `AgentConsole`, `Demo`, `HRMS`, `HelpCenter`, `Tickets`)
- `src/data/` — Articles, intents, suggestions, and troubleshooting flow data
- `src/hooks/` — Custom hooks (`useSupportAssistant`)
- `src/services/` — Search, intent detection, conversation, response, and agent chat engines
- `src/theme/` — Material UI theme configuration
- `src/types/` — Shared TypeScript types
- `src/utils/` — Relevance scoring and text normalization helpers

## Additional Documentation

- [ARCHITECTURE_BACKEND.md](./ARCHITECTURE_BACKEND.md)
- [INTEGRATION_FLOW.md](./INTEGRATION_FLOW.md)
