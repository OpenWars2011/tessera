# Tessera ID einrichten

Die Tessera ID ist ein Konto für alle Tessera-Apps auf `openwars2011.github.io`:
Tessera, WerkSuite, Zugzwang und die IPTV-Website. Wer sich auf einer Seite anmeldet,
ist auf allen angemeldet, weil alle dieselbe Adresse und denselben Anmeldespeicher (`tessera.auth`) nutzen.

Solange `id/config.js` leer ist, läuft alles wie bisher ohne Anmeldung.

## 1. Supabase-Projekt anlegen (einmalig, ca. 10 Minuten)

1. Auf [supabase.com](https://supabase.com) ein kostenloses Konto erstellen und **New project** wählen.
   Name: `tessera-id`, Region: **Central EU (Frankfurt)** oder **Zurich**, falls angeboten.
2. **Authentication → Sign In / Providers → Email**: eingeschaltet lassen, „Confirm email“ an.
3. **Authentication → URL Configuration**
   - Site URL: `https://openwars2011.github.io/tessera/`
   - Redirect URLs: `https://openwars2011.github.io/**`
4. **SQL Editor → New query**: den Inhalt von `id/setup.sql` einfügen und **Run** drücken.
   Das legt die Tabelle für die Online-Funktionen von Zugzwang an.
5. **Project Settings → API**: die **Project URL** und den **anon public**-Schlüssel kopieren
   und in `id/config.js` eintragen. Den `service_role`-Schlüssel nie dort eintragen: die Datei ist öffentlich.

## 2. Eine App anschliessen

In den `<head>` jeder Seite unter `openwars2011.github.io`:

```html
<script src="/tessera/id/config.js"></script>
<script src="/tessera/id/tessera-id.js" defer></script>
```

Der Knopf „Mit Tessera ID anmelden“ erscheint in einem Element mit `data-tessera-id`,
sonst schwebend oben rechts. Im Code der App:

```js
await TesseraID.ready;          // wartet, bis die Anmeldung geprüft ist
TesseraID.user();               // angemeldete Person oder null
TesseraID.onChange(u => ...);   // bei An- und Abmeldung
TesseraID.open('login');        // Anmeldefenster öffnen ('signup' zum Registrieren)
const sb = await TesseraID.client(); // Supabase-Client für eigene Tabellen
```

## 3. Was noch offen ist

- **Aktienkompass** läuft auf einer eigenen Adresse mit eigenem Server und eigenem Login.
  Dort braucht es einen Knopf „Mit Tessera ID anmelden“, der über Supabase anmeldet und das Konto verknüpft.
- **Zugzwang**: Zahlungen und „Konto löschen“ brauchen die Supabase Edge Function `shop`, die es noch nicht gibt.
- Apps auf claude.ai und lokale Apps können die Tessera ID nicht nutzen.
