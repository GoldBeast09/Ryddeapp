--
-- File generated with SQLiteStudio v3.4.21 on Fri Dec 11 20:19:31 2026
--
-- Text encoding used: System
--
PRAGMA foreign_keys = off;
BEGIN TRANSACTION;

-- Table: Brukere
CREATE TABLE IF NOT EXISTS Brukere (
    Bruker_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Brukernavn TEXT NOT NULL UNIQUE,
    Passord_Hash TEXT NOT NULL,
    Navn TEXT NOT NULL
);
INSERT INTO Brukere (Bruker_ID, Brukernavn, Passord_Hash, Navn) VALUES (1, 'Kari', '$2b$10$JlwkjRfCIO0rsCQ0k/BHQ.kjJtlqM/RtXXvu5AXqkllEnhesJjvYO', 'Kari Nordmann'); -- passord: passord123
INSERT INTO Brukere (Bruker_ID, Brukernavn, Passord_Hash, Navn) VALUES (2, 'Per', 'MIDLERTIDIG_HASH_PER', 'Per Nordmann');
INSERT INTO Brukere (Bruker_ID, Brukernavn, Passord_Hash, Navn) VALUES (3, 'Ola', 'MIDLERTIDIG_HASH_OLA', 'Ola Nordmann');
INSERT INTO Brukere (Bruker_ID, Brukernavn, Passord_Hash, Navn) VALUES (4, 'Line', 'MIDLERTIDIG_HASH_LINE', 'Line Nordmann');

-- Table: FullforteOppgaver
CREATE TABLE IF NOT EXISTS FullforteOppgaver (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Bruker_ID INTEGER NOT NULL,
    Oppgave_ID INTEGER NOT NULL,
    Gruppe_ID INTEGER NOT NULL,
    Fullfort_Tidspunkt TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (Bruker_ID) REFERENCES Brukere(Bruker_ID) ON DELETE CASCADE,
    FOREIGN KEY (Oppgave_ID) REFERENCES Oppgaver(Oppgave_ID) ON DELETE CASCADE,
    FOREIGN KEY (Gruppe_ID) REFERENCES Grupper(Gruppe_ID) ON DELETE CASCADE
);
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (1, 1, 1, 1, '2026-11-18 08:15:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (2, 1, 4, 1, '2026-11-18 17:30:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (3, 1, 5, 1, '2026-11-19 16:45:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (4, 2, 2, 1, '2026-11-18 19:00:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (5, 2, 3, 1, '2026-11-19 20:10:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (6, 3, 3, 1, '2026-11-17 18:20:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (7, 3, 1, 1, '2026-11-20 09:05:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (8, 4, 2, 1, '2026-11-19 15:40:00');
INSERT INTO FullforteOppgaver (ID, Bruker_ID, Oppgave_ID, Gruppe_ID, Fullfort_Tidspunkt) VALUES (9, 3, 2, 2, '2026-11-15 14:00:00');

-- Table: Gruppe_Medlemmer
CREATE TABLE IF NOT EXISTS Gruppe_Medlemmer (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Bruker_ID INTEGER NOT NULL,
    Gruppe_ID INTEGER NOT NULL,
    Rolle TEXT NOT NULL DEFAULT 'medlem',
    UNIQUE(Bruker_ID, Gruppe_ID),
    FOREIGN KEY (Bruker_ID) REFERENCES Brukere(Bruker_ID) ON DELETE CASCADE,
    FOREIGN KEY (Gruppe_ID) REFERENCES Grupper(Gruppe_ID) ON DELETE CASCADE
);
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (1, 1, 1, 'admin');
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (2, 2, 1, 'admin');
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (3, 3, 1, 'medlem');
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (4, 4, 1, 'medlem');
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (5, 2, 2, 'admin');
INSERT INTO Gruppe_Medlemmer (ID, Bruker_ID, Gruppe_ID, Rolle) VALUES (6, 3, 2, 'medlem');

-- Table: Grupper
CREATE TABLE IF NOT EXISTS Grupper (
    Gruppe_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Navn TEXT NOT NULL
);
INSERT INTO Grupper (Gruppe_ID, Navn) VALUES (1, 'Familien Nordmann');
INSERT INTO Grupper (Gruppe_ID, Navn) VALUES (2, 'Hytta på fjellet');

-- Table: Oppgaver
CREATE TABLE IF NOT EXISTS Oppgaver (
    Oppgave_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Tittel TEXT NOT NULL,
    Beskrivelse TEXT
);
INSERT INTO Oppgaver (Oppgave_ID, Tittel, Beskrivelse) VALUES (1, 'Tømme oppvaskmaskin', 'Tøm ren oppvask og sett inn det som står på benken');
INSERT INTO Oppgaver (Oppgave_ID, Tittel, Beskrivelse) VALUES (2, 'Støvsuge stua', 'Støvsug gulv, tepper og under sofaen');
INSERT INTO Oppgaver (Oppgave_ID, Tittel, Beskrivelse) VALUES (3, 'Ta ut søppel', 'Sorter restavfall, plast og papp og bær ut i dunkene');
INSERT INTO Oppgaver (Oppgave_ID, Tittel, Beskrivelse) VALUES (4, 'Vaske badet', 'Vask servant, speil, toalett og dusj');
INSERT INTO Oppgaver (Oppgave_ID, Tittel, Beskrivelse) VALUES (5, 'Handle mat', 'Handle inn etter ukens handleliste');

COMMIT TRANSACTION;
PRAGMA foreign_keys = on;
