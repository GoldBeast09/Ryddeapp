// Hent elementer fra HTML-siden
const aktivGruppeEl = document.getElementById('aktivGruppe');
const statistikkListeEl = document.getElementById('statistikkListe');
const oppgaveListeEl = document.getElementById('oppgaveListe');
const statusMeldingEl = document.getElementById('statusMelding');
const loggUtKnapp = document.getElementById('loggUtKnapp');

// 1. Hent innlogget bruker og aktiv gruppe
async function hentBrukerInfo() {
    try {
        const res = await fetch('/api/me');
        if (res.status === 401) {
            window.location.href = '/login.html';
            return;
        }
        const data = await res.json();

        // Finn navnet på den aktive gruppen
        const aktivGruppe = data.grupper.find(g => g.Gruppe_ID === data.aktivGruppeId);
        if (aktivGruppe) {
            aktivGruppeEl.textContent = `${aktivGruppe.Navn} (${data.navn || data.brukernavn})`;
        } else {
            aktivGruppeEl.textContent = 'Ingen aktiv gruppe';
        }
    } catch (err) {
        console.error('Feil ved henting av brukerinfo:', err);
        aktivGruppeEl.textContent = 'Kunne ikke laste gruppe';
    }
}

// 2. Hent og vis statistikk for den aktive gruppen
async function hentStatistikk() {
    try {
        const res = await fetch('/api/statistikk');
        if (!res.ok) return;

        const statistikk = await res.json();
        statistikkListeEl.innerHTML = '';

        statistikk.forEach((medlem) => {
            const li = document.createElement('li');

            const navnSpan = document.createElement('span');
            navnSpan.textContent = medlem.Navn || medlem.Brukernavn;

            const tallSpan = document.createElement('span');
            tallSpan.className = 'statistikk-tall';
            tallSpan.textContent = `${medlem.Antall} utført`;

            li.appendChild(navnSpan);
            li.appendChild(tallSpan);
            statistikkListeEl.appendChild(li);
        });
    } catch (err) {
        console.error('Feil ved henting av statistikk:', err);
    }
}

// 3. Hent og vis oppgaver som klikkbare <details>-kort
async function hentOppgaver() {
    try {
        const res = await fetch('/api/oppgaver');
        if (!res.ok) return;

        const oppgaver = await res.json();
        oppgaveListeEl.innerHTML = '';

        oppgaver.forEach((oppgave) => {
            const details = document.createElement('details');
            details.className = 'oppgave-kort';

            // Kun tittelen vises før man klikker
            const summary = document.createElement('summary');
            summary.textContent = oppgave.Tittel;

            // Innholdet som åpnes ved klikk
            const innholdDiv = document.createElement('div');
            innholdDiv.className = 'oppgave-innhold';

            const beskrivelseP = document.createElement('p');
            beskrivelseP.textContent = oppgave.Beskrivelse || 'Ingen beskrivelse tilgjengelig.';

            const registrerKnapp = document.createElement('button');
            registrerKnapp.textContent = 'Registrer utført';
            registrerKnapp.addEventListener('click', () => {
                registrerOppgave(oppgave.Oppgave_ID, oppgave.Tittel);
            });

            innholdDiv.appendChild(beskrivelseP);
            innholdDiv.appendChild(registrerKnapp);
            details.appendChild(summary);
            details.appendChild(innholdDiv);
            oppgaveListeEl.appendChild(details);
        });
    } catch (err) {
        console.error('Feil ved henting av oppgaver:', err);
    }
}

// 4. Send registrering av utført oppgave til serveren
async function registrerOppgave(oppgaveId, tittel) {
    try {
        const res = await fetch('/api/utfort', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ oppgaveId })
        });

        const data = await res.json();

        if (res.ok) {
            statusMeldingEl.style.color = '#1e7e34';
            statusMeldingEl.textContent = `«${tittel}» er registrert som utført!`;
            // Oppdater statistikken umiddelbart
            hentStatistikk();
        } else {
            statusMeldingEl.style.color = '#c53030';
            statusMeldingEl.textContent = data.feil || 'Noe gikk galt ved registrering.';
        }
    } catch (err) {
        console.error('Feil ved registrering av oppgave:', err);
        statusMeldingEl.style.color = '#c53030';
        statusMeldingEl.textContent = 'Kunne ikke kontakte serveren.';
    }
}

// 5. Logg ut brukeren
loggUtKnapp.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login.html';
});

// Kjør funksjonene når siden lastes inn
hentBrukerInfo();
hentStatistikk();
hentOppgaver();