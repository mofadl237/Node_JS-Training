# Frontend Build Error Diagnosis — Turbopack `0xc0000142`

**Status:** `DIAGNOSED (PARTIAL) — NOT FIXED — NOT BYPASSED — NO CONFIG/SCRIPT/SOURCE CHANGE`

**Date:** 2026-12-10 · **Context:** requested during Day 13A G6a (“diagnose and document separately; do not hide or bypass”). Tracked since Day 12 as `D12-F3` / `D13-G0-05` (deferred to Day 14).

---

## 1. Symptom (reproduced today)

`npm run build` (`next build`, Next 16.4.5, Turbopack, Node v22.16.0, Windows) exits with code 1:

```
TurbopackInternalError: [project]/app/globals.css.css [app-client] (css)
  ... Execution of parse_css failed
  ... Execution of <PostCssTransformedAsset as Asset>::content failed
  ... Execution of evaluate_webpack_loader failed
  - creating new process
  - node process exited before we could connect to it with exit code: 0xc0000142
```

`0xc0000142` is Windows `STATUS_DLL_INIT_FAILED`: a child `node.exe` that Turbopack spawns to evaluate the PostCSS/Tailwind loader dies during DLL initialization before it can connect back.

## 2. Experiments

| # | Command / probe | Result |
|---|---|---|
| 1 | `npm run build` (Turbopack) | **FAIL**, exit 1, error above (previously recorded in Day 12 G6/G7/G8 and Day 13; reproduced again today) |
| 2 | `node -e "spawnSync(process.execPath,['-v'])"` from the same shell | OK (status 0, `v22.16.0`) — plain child spawn works |
| 3 | `npx next build --webpack` (diagnostic only; no config change) | **PASS**, exit 0, all routes listed (incl. `/api/admin/[...path]`, `/api/session`, `ƒ Proxy`) |
| 4 | Environment during the run | ~307 processes; 23 `chrome.exe`, 7 `node.exe`, 16 `Code.exe` |
| 5 | `npm run build` again during Day 13A G6b (after adding the commerce-settings page) | **FAIL**, exit 1, same `0xc0000142` error (`fe-build-g6b-turbopack.log`) |
| 6 | `npx next build --webpack` during G6b | **PASS**, exit 0; `/{locale}/dashboard/commerce-settings` and `/api/admin/[...path]` listed (`fe-build-g6b-webpack.log`) |

Logs (outside the repo): `C:\Users\mohamed\AppData\Local\Temp\opencode\fe-build-1.log`, `fe-build-webpack.log`.

## 3. What this shows

- The failure is **specific to Turbopack’s PostCSS child-process evaluation** on this machine/session, not to application code, types, routes or CSS content: the same source builds with webpack.
- A plain Node child process can start, so “Node cannot spawn” is ruled out; what fails is the specific worker process Turbopack launches for the loader.
- Root cause is **not proven**. Candidates (unverified): Windows desktop-heap/handle exhaustion for processes started with the Turbopack worker’s environment, antivirus/Defender interference with the spawned `node.exe`, or a Turbopack-on-Windows issue in Next 16.4.5. The earlier note that it passed in Day 12 G4 (`PROGRESS §99.3`) and failed from G6 on is consistent with an environment-state cause, not a code change (no `globals.css`/styles changes were involved).

## 4. What was deliberately NOT done

- No change to `package.json` scripts, `next.config.ts`, `postcss`, Tailwind, CSS or any source.
- No process was killed (the dev server on 3001 / Chrome / editors were left running) and no AV exclusion was added.
- `next build --webpack` is **evidence, not the fix**: switching the project’s build to webpack is a config/tooling decision that needs owner approval, and it changes bundler behavior vs. what the project documents (Turbopack).
- Because exp. 1 still fails, the Definition-of-Done item “`npm run build` green” remains **FAIL** for the frontend; it must not be reported as green. (`.next/` is git-ignored; the diagnostic run only refreshed it.)

## 5. Suggested next steps (need owner approval where marked)

1. Re-run `npm run build` after closing Chrome/dev server and rebooting (cheap; tests the desktop-heap/process-pressure theory). *No code change.*
2. Run it from a fresh elevated terminal and once more with Defender real-time scanning paused for the project folder, to test the AV theory. *Environment change — owner’s machine.*
3. Try the next patch of Next 16.4.x / newer Turbopack once available (`package.json` dependency change ⇒ needs approval).
4. If it stays unfixable, decide explicitly whether `npm run build` should use `--webpack` on this machine (tooling decision ⇒ owner approval; record it in `AGENTS.md`/`DAY13A_TASKS`).

Until one of these is done, G6b must report `npm run build` truthfully (currently FAIL under Turbopack, PASS under `--webpack` diagnostic only).
