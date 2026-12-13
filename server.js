const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const Database = require('better-sqlite3');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
const PORT = 3000;

// Koble til SQLite-databasen og skru på sjekk av fremmednøkler
const db = new Database('./database/ryddeapp.db');
db.pragma('foreign_keys = ON');

// Middleware for å tolke JSON og skjemadata, samt servere frontend-filer
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Oppsett av sesjonshåndtering for innlogging
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Sett til false når du tester lokalt over http
}));

// Middleware som beskytter endepunkter mot uinnloggede brukere
function kreverInnlogging(req, res, next) {
    if (!req.session.brukerId) {
        return res.status(401).json({ feil: 'Du må være logget inn for å gjøre dette.' });
    }
    next();
}

// Test-endepunkt: Hent alle tilgjengelige oppgaver
app.get('/api/oppgaver', (req, res) => {
    const oppgaver = db.prepare('SELECT * FROM Oppgaver').all();
    res.json(oppgaver);
});

async function sjekkBruker(brukernavn, passord) {
    const bruker = db.prepare(`SELECT * FROM BRUKERE
        WHERE brukernavn = ?`).get(brukernavn);


        if (!bruker) {
            return null;
        }
    
    const riktigPassord = await bcrypt.compare(passord, bruker.Passord_Hash);
    if (!riktigPassord) {
        return null;
    }
    return {
        brukerId: bruker.Bruker_ID,
        brukernavn: bruker.Brukernavn,
        navn: bruker.Navn
    };
}

app.post('/api/login', async (req, res) => {
    const {brukernavn, passord} = req.body;
    if (!brukernavn || !passord) {
        return res.status(400).json({feil: 'brukernavn og passord må fylles ut'});
    }

    const bruker = await sjekkBruker(brukernavn, passord);
    if (!bruker) {
        return res.status(401).json({feil: 'Ugyldig brukernavn eller passord'});
    }

    const grupper = db.prepare(`SELECT g.Gruppe_ID, g.Navn, gm.Rolle FROM Grupper g
        JOIN Gruppe_Medlemmer gm ON g.Gruppe_ID = gm.Gruppe_ID
        WHERE gm.Bruker_ID = ?`).all(bruker.brukerId);

    req.session.brukerId = bruker.brukerId;
    req.session.brukernavn = bruker.brukernavn;
    req.session.navn = bruker.navn;             
    req.session.aktivGruppeId = grupper.length > 0 ? grupper[0].Gruppe_ID : null;

    res.json({
        melding: 'Innlogging vellykket',
        bruker: bruker,
        grupper: grupper
    });
});


app.get('/api/me', kreverInnlogging, (req, res) => {
    const grupper = db.prepare(`
        SELECT g.Gruppe_ID, g.Navn, gm.Rolle
        FROM Grupper g
        JOIN Gruppe_Medlemmer gm ON g.Gruppe_ID = gm.Gruppe_ID
        WHERE gm.Bruker_ID = ?
    `).all(req.session.brukerId);

    res.json({
        brukerId: req.session.brukerId,
        brukernavn: req.session.brukernavn, 
        navn: req.session.navn,
        aktivGruppeId: req.session.aktivGruppeId,
        grupper: grupper
    });
});


function kreverInnloggingSide(req, res, next) {
    if (!req.session.brukerId) {
        return res.redirect('/login.html');
    }
    next();
}

app.get('/app', kreverInnloggingSide, (req, res) => {
    res.sendFile(path.join(__dirname, 'app', 'index.html'));
});

app.get('/', (req, res) => {
    if (req.session.brukerId) {
        return res.redirect('/app');
    }
    res.redirect('/login.html');
});

app.get('/profil', kreverInnloggingSide, (req, res) => {
    res.sendFile(path.join(__dirname, 'app', 'profil.html'));
});

app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ feil: 'Kunne ikke logge ut.' });
        }
        res.json({ melding: 'Logget ut' });
    });
});

app.post('/api/utfort', kreverInnlogging, (req, res) => {
    const {oppgaveId} = req.body;
    if (!oppgaveId) {
        return res.status(400).json ({feil: 'oppgaveId må fylles ut'});
    }
    if (!req.session.aktivGruppeId) {
        return res.status(400).json ({feil: 'Ingen aktiv gruppe valgt'});
    }

    const oppgave = db.prepare(`SELECT Oppgave_ID FROM Oppgaver
        WHERE Oppgave_ID = ?`).get(oppgaveId);
    
    if (!oppgave) {
        return res.status(404).json ({feil: 'oppgaveId eksisterer ikke'});
    }

    const registrertOppgave = db.prepare (`INSERT INTO FullforteOppgaver (Bruker_ID, Gruppe_ID, Oppgave_ID) VALUES 
        (?, ?, ?)`).run(req.session.brukerId, req.session.aktivGruppeId, oppgaveId);
    
    res.status(201).json({
    melding: 'Oppgave registrert!',
    registrertId: registrertOppgave.lastInsertRowid
    });
});

app.get('/api/statistikk', kreverInnlogging, (req, res) => {
    const aktivGruppeId = req.session.aktivGruppeId;
    if (!aktivGruppeId) {
        return res.status(400).json ({feil: 'Ingen aktiv gruppe valgt'});
    }
    const statestikk = db.prepare(`SELECT b.Brukernavn, count(fo.ID) as Antall FROM Brukere b
        LEFT JOIN Gruppe_Medlemmer gm ON b.Bruker_ID = gm.Bruker_ID
        LEFT JOIN Grupper g ON gm.Gruppe_ID = g.Gruppe_ID
        LEFT JOIN FullforteOppgaver fo 
        ON g.Gruppe_ID = fo.Gruppe_ID 
        AND b.Bruker_ID = fo.Bruker_ID
        WHERE gm.Gruppe_ID = ?
        GROUP BY b.Bruker_ID
        ORDER BY Antall DESC`).all(aktivGruppeId)
    
    res.json(statestikk)
})

app.post('/api/bytt-gruppe', kreverInnlogging, (req, res) => {
    const { gruppeId } = req.body;
    if (!gruppeId) {
        return res.status(400).json({ feil: 'gruppeId mangler' });
    }

    const medlemskap = db.prepare(`
        SELECT Gruppe_ID 
        FROM Gruppe_Medlemmer 
        WHERE Bruker_ID = ? AND Gruppe_ID = ?
    `).get(req.session.brukerId, gruppeId);

    if (!medlemskap) {
        return res.status(403).json({ feil: 'Du har ikke tilgang til denne gruppen.' });
    }

    req.session.aktivGruppeId = Number(gruppeId);

    res.json({
        melding: 'Aktiv gruppe oppdatert!',
        aktivGruppeId: req.session.aktivGruppeId
    });
});

app.get('/api/min-statistikk', kreverInnlogging, (req, res) => {
    const brukerId = req.session.brukerId;
    const aktivGruppeId = req.session.aktivGruppeId;

    const totaltRad = db.prepare(`
        SELECT COUNT(*) AS totalt 
        FROM FullforteOppgaver 
        WHERE Bruker_ID = ?
    `).get(brukerId);

    let aktivGruppeAntall = 0;
    if (aktivGruppeId) {
        const gruppeRad = db.prepare(`
            SELECT COUNT(*) AS antall 
            FROM FullforteOppgaver 
            WHERE Bruker_ID = ? AND Gruppe_ID = ?
        `).get(brukerId, aktivGruppeId);
        aktivGruppeAntall = gruppeRad.antall;
    }

    res.json({
        totalt: totaltRad.totalt,
        aktivGruppe: aktivGruppeAntall
    });
});

app.listen(PORT, () => {
    console.log(`Server kjører på http://localhost:${PORT}`);
});