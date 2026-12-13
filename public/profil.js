const profilNavnEL = document.getElementById("profilNavn");
const gruppeListeEl = document.getElementById("gruppeListe");
const gruppeStatusEl = document.getElementById("gruppeStatus");
const totaltAntallEl = document.getElementById("totalAntall");
const aktivGruppeAntallEl = document.getElementById("aktivGruppeAntall");
const loggUtKnapp = document.getElementById("loggUtKnapp");

async function hentProfilOgGrupper() {
    try {
        const res = await fetch('/api/me');
        if (res.status === 401) {
            window.location.href = '/login.html';
            return;
        }
        const data = await res.json();

        const 
    } catch (err) {
        console.error('Feil ved henting av brukerinfo:', err);
        profilNavnEL.textContent = 'Kunne ikke laste gruppe';
}


};