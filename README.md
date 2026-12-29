# Halbzeit

Trainings-App als installierbare Web-App: 10 Minuten morgens, 10 Minuten abends. Läuft ohne Server und offline, alle Einträge bleiben auf dem eigenen Gerät.

Schrift: Archivo, SIL Open Font License (`fonts/OFL.txt`).

`dienst/` und `wrangler.jsonc`: kleiner Versanddienst für Push-Erinnerungen (Cloudflare Workers). Er enthält keine Schlüssel, sondern erzeugt sie beim ersten Start selbst.
