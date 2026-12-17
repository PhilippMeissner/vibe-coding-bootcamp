# Vibe Coding Bootcamp – Session 4 (Übungsrepo)

Fork von PhilippMeissner/vibe-coding-bootcamp für die Session „Deployment & Hosting – Vom Laptop zur Live-App“ (17.12.2026).
Next.js-App, verbunden mit Vercel. Ablauf und Aufgaben stehen in `README.md`.

## Wichtig zu Vercel
- Jeder Push auf `main` löst automatisch ein neues Deployment der Live-Seite aus.
- Pushes auf andere Branches erzeugen nur eine Vorschau (Preview Deployment).

## Umgebungsvariablen und Secrets
- Werte gehören in `.env` (lokal) bzw. in die Environment Variables bei Vercel – nie in den Code und nie ins Repo.
- `.env` steht in der `.gitignore` und darf nicht committet werden. `.env.example` enthält nur leere Platzhalter.
- Alles mit `NEXT_PUBLIC_` ist auf der Website öffentlich sichtbar. Keine privaten Daten oder Schlüssel dort eintragen.

## Git-Regeln
- Vor jeder Änderung einen eigenen Branch anlegen, nicht direkt auf `main` arbeiten.
- Vor dem Stagen den Diff zeigen.
- Kleine Commits mit klarer Beschreibung. Nur auf Wunsch committen oder pushen.
- `git add <datei>` statt `git add -A`.
- Keine `.env`-Dateien oder Secrets committen.
- Kein `--no-verify`, kein `--force`, keine History umschreiben.
- Änderungen so halten, dass ein Mensch sie in Ruhe prüfen kann.

## Arbeitsweise
- Sprache: Deutsch, einfach erklären. Mark ist Designer und kein Entwickler.
- Befehle im Terminal kurz erklären, bevor sie ausgeführt werden.
