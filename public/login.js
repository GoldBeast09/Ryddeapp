const loginForm = document.getElementById('loginForm');
const feilmelding = document.getElementById('feilmelding');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    feilmelding.textContent = '';

    const brukernavn = document.getElementById('brukernavn').value;
    const passord = document.getElementById('passord').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ brukernavn, passord })
        });

        const data = await response.json();

        if (response.ok) {
            // Sender brukeren videre til hovedsiden når innloggingen er godkjent
            window.location.href = '/index.html';
        } else {
            feilmelding.textContent = data.feil || 'Noe gikk galt ved innlogging.';
        }
    } catch (error) {
        feilmelding.textContent = 'Fikk ikke kontakt med serveren.';
    }
});