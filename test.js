const BASE_URL = 'http://localhost:3000';

// Testbruker fra databasen din (endre hvis du bruker andre testdata)
const TEST_BRUKER = {
    brukernavn: 'Kari',
    passord: 'passord123'
};

async function kjorTester() {
    console.log('Starter automatisk testing av Ryddeapp...\n');
    let sessionCookie = '';

    // 1. Sjekk at uinnloggede stoppes fra beskyttet API
    const uinnloggetRes = await fetch(`${BASE_URL}/api/me`);
    if (uinnloggetRes.status === 401) {
        console.log('Test 1 OK: Uinnlogget bruker ble nektet tilgang (401)');
    } else {
        console.log(`Test 1 FEILET: Forventet 401, fikk ${uinnloggetRes.status}`);
    }

    // 2. Sjekk at feil passord avvises
    const feilPassRes = await fetch(`${BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brukernavn: TEST_BRUKER.brukernavn, passord: 'feil-passord' })
    });
    if (feilPassRes.status === 401) {
        console.log('Test 2 OK: Feil passord ble avvist med 401');
    } else {
        console.log(`Test 2 FEILET: Forventet 401 ved feil passord, fikk ${feilPassRes.status}`);
    }

    // 3. Sjekk gyldig innlogging og ta vare på sesjons-cookien
    const loginRes = await fetch(`${BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(TEST_BRUKER)
    });
    const setCookieHeader = loginRes.headers.get('set-cookie');
    if (loginRes.status === 200 && setCookieHeader) {
        sessionCookie = setCookieHeader.split(';')[0];
        console.log('Test 3 OK: Innlogging godkjent (200) og sesjon opprettet');
    } else {
        console.log(`Test 3 FEILET: Innlogging feilet (status ${loginRes.status})`);
        return; // Stopper videre testing hvis innlogging ikke virker
    }

    // 4. Sjekk at sesjonen husker brukeren på /api/me
    const meRes = await fetch(`${BASE_URL}/api/me`, {
        headers: { 'Cookie': sessionCookie }
    });
    const meData = await meRes.json();
    if (meRes.status === 200 && meData.brukernavn === TEST_BRUKER.brukernavn) {
        console.log(`Test 4 OK: /api/me returnerte innlogget bruker (${meData.Navn || meData.brukernavn})`);
    } else {
        console.log('Test 4 FEILET: Kunne ikke hente innlogget bruker fra sesjon', meData);
    }

    // 5. Sjekk registrering av utført oppgave (når du har laget POST /api/utfort)
    const utfortRes = await fetch(`${BASE_URL}/api/utfort`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Cookie': sessionCookie
        },
        body: JSON.stringify({ oppgaveId: 1 })
    });
    if (utfortRes.status === 200 || utfortRes.status === 201) {
        console.log('Test 5 OK: Registrering av utført oppgave fungerte');
    } else {
        console.log(`Test 5 INFO: /api/utfort svarte med ${utfortRes.status} (ikke laget ennå?)`);
    }

    // 6. Sjekk at utlogging avslutter sesjonen
    await fetch(`${BASE_URL}/api/logout`, {
        method: 'POST',
        headers: { 'Cookie': sessionCookie }
    });
    const etterLogoutRes = await fetch(`${BASE_URL}/api/me`, {
        headers: { 'Cookie': sessionCookie }
    });
    if (etterLogoutRes.status === 401) {
        console.log('Test 6 OK: Utlogging avsluttet sesjonen (401 etter logout)');
    } else {
        console.log(`Test 6 FEILET: Sesjonen er fortsatt aktiv etter utlogging (${etterLogoutRes.status})`);
    }
}

kjorTester();