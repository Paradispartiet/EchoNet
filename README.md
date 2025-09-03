# EchoNet – Minimal web-app prototype

Dette er en **helt statisk** prototype (ingen backend) for å demonstrere to kjernefunksjoner:

1. **Personlig AI-agent (mock):** En enkel, regelbasert plassholder som svarer kort.
2. **Trådlagring:** Samtaler lagres i **localStorage** i nettleseren. Du kan opprette flere tråder, gi dem tittel, og eksportere alt til `.json`.

> Målet er å ha noe som **kan vises og klikkes på**, før vi kobler til en ekte API + database.

---

## Kom i gang

1. Åpne `index.html` i en nettleser – ferdig.
2. Skriv meldinger. Slå av/på *AI-agent* i toppbaren.
3. Opprett nye tråder. Endre tittel ved å klikke på tittelfeltet.
4. Eksporter alle tråder til en `.json`-fil når du vil.

Du kan **hoste** dette direkte på GitHub Pages (last opp filene i et repo og slå på Pages), Replit, Netlify eller Vercel. Den er helt statisk og krever ingen bygging.

---

## Veien videre (bytte ut mock med ekte backend)

**A. Autentisering + database (anbefalt: Supabase)**  
- E-post magic link / passordløs innlogging.
- Tabeller:
  - `threads(id, user_id, title, created_at, updated_at)`
  - `messages(id, thread_id, role, content, ts)`
- RLS-policy for at brukere bare ser egne tråder.

**B. AI-agent (OpenAI eller annen leverandør)**  
- Backend-endepunkt `/api/chat` som tar `{thread_id, messages}` og returnerer svar.
- Strømming (Server-Sent Events) for god skriveopplevelse.
- Systemprompt for agentens stil + husk fra trådkontekst.

**C. Synkronisering**  
- Når bruker er innlogget: lese/lagre til Supabase i stedet for localStorage.
- Lokalt fallback når offline.

**D. UI-forbedringer**  
- “Trådlinje” i bakgrunnen (ligger allerede som visuell stripe) kan fylles med korte resymeer av siste meldinger eller **innsiktskort** (små chips).  
- Hurtigtaster, slette/arkivere tråd, søk i alle tråder.

---

## Sikkerhet og personvern

- Ingen data sendes ut av din maskin i denne statiske prototypen.
- Når vi kobler til backend: bruk Row Level Security og kryptert trafikk (HTTPS).

---

## Lisens

MIT – bruk fritt.
