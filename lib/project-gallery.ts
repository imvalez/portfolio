import type { Project } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";

type Text = { alt: string; caption: string };
type Shot = { src: string; width: number; height: number; it: Text; en: Text };

/** The reading order of the project pages: the "next project" card follows it, then loops. */
export const projectOrder = ["hrm-gestionale", "matchpro", "fitness-intelligence", "sito-vivo", "portfolio-tattoo"];

const wide = (name: string) => ({ src: `/projects/${name}.jpg`, width: 1440, height: 900 });
const phone = (name: string) => ({ src: `/projects/${name}.jpg`, width: 780, height: 1688 });

/** Screens of each project in use, by slug. A portrait first screen also sits in front of the cover. */
const gallery: Record<string, Shot[]> = {
  "hrm-gestionale": [
    {
      ...wide("pdm-richieste"),
      it: {
        alt: "Demo PDM System, richieste di ferie e permessi: contatori, filtri e una tabella di richieste dimostrative con date, note e azioni.",
        caption: "Le richieste di ferie e permessi: contatori, filtri e tabella. Dati di prova.",
      },
      en: {
        alt: "PDM System demo, leave requests: counters, filters and a table of demo requests with dates, notes and actions.",
        caption: "Leave requests: counters, filters and a table. Demo data.",
      },
    },
    {
      ...wide("pdm-trasferte"),
      it: {
        alt: "Demo PDM System, trasferte: totali approvate, in attesa e respinte e una tabella con destinazione, commessa, costo e passaggi di approvazione.",
        caption: "Le trasferte: totali per stato e tabella con destinazione, commessa, costo e approvazioni. Dati di prova.",
      },
      en: {
        alt: "PDM System demo, business trips: approved, pending and rejected totals and a table with destination, job code, cost and approval steps.",
        caption: "Business trips: totals by status and a table with destination, job code, cost and approvals. Demo data.",
      },
    },
  ],
  matchpro: [
    {
      ...phone("matchpro-app-campo"),
      it: {
        alt: "Schermata di MatchPro con il campo da calcetto visto dall’alto: quattro giocatori blu (Squadra Bianchi) a sinistra e quattro rossi (Squadra Neri) a destra, con il nome sotto ogni giocatore; sotto il pulsante «Salva Formazione» e la panchina vuota. Nomi e dati sono di prova.",
        caption: "Il campo con le due squadre schierate. Nomi e dati di prova.",
      },
      en: {
        alt: "MatchPro screen showing a five-a-side pitch from above: four blue players (Squadra Bianchi) on the left and four red players (Squadra Neri) on the right, each with a name label; below, a \"Salva Formazione\" (save lineup) button and an empty bench. Names and data are demo data.",
        caption: "The pitch with the two teams placed. Demo names and data; the app interface is in Italian.",
      },
    },
    {
      ...phone("matchpro-app-partita"),
      it: {
        alt: "Schermata di MatchPro con l’elenco dei giocatori di una partita di calcetto: giocatori della Squadra Neri e della Squadra Bianchi con il pulsante verde «Confermato», due in panchina con il pulsante arancione «In attesa». Nomi e dati sono di prova.",
        caption: "I giocatori della partita, con «Confermato» e «In attesa». Nomi e dati di prova.",
      },
      en: {
        alt: "MatchPro screen listing the players of a five-a-side match: players in the two teams with a green \"Confermato\" (confirmed) badge, two on the bench with an orange \"In attesa\" (pending) badge. Names and data are demo data.",
        caption: "The players of the match, confirmed or pending. Demo names and data.",
      },
    },
    {
      ...phone("matchpro-app-scopri"),
      it: {
        alt: "Schermata «Scopri» di MatchPro, vista elenco: schede di partite pubbliche con data, conto alla rovescia, orario, luogo, formato 5 vs 5, numero di giocatori iscritti e pulsante «Richiedi». Luoghi e partite sono di prova.",
        caption: "«Scopri», in elenco: le partite pubbliche con data, luogo e iscritti. Dati di prova.",
      },
      en: {
        alt: "MatchPro \"Scopri\" (discover) screen, list view: cards of public matches with date, countdown, time, venue, 5 vs 5 format, number of registered players and a \"Richiedi\" (request to join) button. Venues and matches are demo data.",
        caption: "\"Scopri\" as a list: public matches with date, venue and players. Demo data.",
      },
    },
    {
      ...phone("matchpro-app-mappa"),
      it: {
        alt: "Schermata «Scopri» di MatchPro, vista mappa: mappa della zona di Palermo con cinque segnaposto verdi, uno per ogni partita pubblica, sotto i filtri per formato. Le partite sono di prova.",
        caption: "«Scopri», sulla mappa: un segnaposto per partita. Partite di prova.",
      },
      en: {
        alt: "MatchPro \"Scopri\" screen, map view: a map of the Palermo area with five green pins, one per public match, below the format filters. The matches are demo data.",
        caption: "\"Scopri\" on the map: one pin per match. Demo matches.",
      },
    },
    {
      ...phone("matchpro-app-chat"),
      it: {
        alt: "Schermata della chat di una partita in MatchPro: quattro messaggi tra organizzatore e giocatori («Il campo è prenotato per le 20:30», «Porto io i palloni»...), campo di testo «Scrivi un messaggio…» in basso. Nomi e messaggi sono di prova.",
        caption: "La chat della partita. Nomi e messaggi di prova.",
      },
      en: {
        alt: "MatchPro match chat screen: four messages between organiser and players (the pitch is booked for 20:30, someone brings the balls...), with a \"Scrivi un messaggio…\" input at the bottom. Names and messages are demo data.",
        caption: "The match chat. Demo names and messages.",
      },
    },
  ],
  "sito-vivo": [
    {
      ...phone("sitovivo-pagina"),
      it: {
        alt: "Pagina pubblica di «Barbiere Demo» su telefono: tre servizi con durata e prezzo (Taglio 30 min 15,00 euro, Barba 20 min 10,00 euro, Taglio e barba 45 min 22,00 euro). Negozio e dati sono di prova.",
        caption: "La pagina pubblica dell’attività, con servizi e prezzi. Dati di prova.",
      },
      en: {
        alt: "Public page of \"Barbiere Demo\" on a phone: three services with duration and price (Taglio 30 min 15.00 EUR, Barba 20 min 10.00 EUR, Taglio e barba 45 min 22.00 EUR). Shop and data are demo data.",
        caption: "The shop’s public page, with services and prices. Demo data.",
      },
    },
    {
      ...phone("sitovivo-assistente"),
      it: {
        alt: "Chat dell’assistente di «Barbiere Demo»: la domanda «Quanto costa un taglio e c’è posto nei prossimi giorni?» e la risposta «Il taglio costa 15 euro. Mercoledì c’è posto alle 09:00, 10:00 e alle 10:30», con pulsante «Prenota con l’assistente» e campo di testo. Risposta simulata, dati di prova.",
        caption: "L’assistente risponde con prezzi e orari pubblicati. Risposta del modello simulata, dati di prova.",
      },
      en: {
        alt: "\"Barbiere Demo\" assistant chat: the question \"Quanto costa un taglio e c’è posto nei prossimi giorni?\" (how much is a haircut and is there room in the coming days) and the answer \"Il taglio costa 15 euro. Mercoledì c’è posto alle 09:00, 10:00 e alle 10:30\", with a \"Prenota con l’assistente\" button and a text field. Simulated answer, demo data.",
        caption: "The assistant answers with the published prices and times. Model answer simulated, demo data.",
      },
    },
    {
      ...phone("sitovivo-prenotazione"),
      it: {
        alt: "Prenotazione guidata su telefono: griglia di orari disponibili con 10:30 selezionato, campi nome («Demo») e telefono («000 0000»), riepilogo «Barbiere Demo, Taglio, mercoledì 9 dicembre 2026 alle 10:30» e pulsante «Conferma e prenota». Dati di prova.",
        caption: "Scelta dell’orario e riepilogo prima della conferma. Dati di prova.",
      },
      en: {
        alt: "Guided booking on a phone: grid of available times with 10:30 selected, name (\"Demo\") and phone (\"000 0000\") fields, a summary \"Barbiere Demo, Taglio, Wednesday 9 December 2026 at 10:30\" and a \"Conferma e prenota\" button. Demo data.",
        caption: "Choosing a time and the summary before confirming. Demo data.",
      },
    },
    {
      src: "/projects/sitovivo-agenda.jpg",
      width: 1440,
      height: 864,
      it: {
        alt: "Agenda del barbiere su desktop, «Appuntamenti e blocchi»: cinque voci della giornata (09:30 Taglio, 10:00 Taglio e barba, 11:00 Barba, 13:30 tempo bloccato, 15:30 Taglio) con clienti «Cliente Prova 1..4», telefoni di prova e azioni Sposta, Annulla, Rimuovi blocco.",
        caption: "L’agenda del giorno vista dal barbiere. Dati di prova.",
      },
      en: {
        alt: "Barber's agenda on desktop, \"Appuntamenti e blocchi\": five entries of the day (09:30 haircut, 10:00 haircut and beard, 11:00 beard, 13:30 blocked time, 15:30 haircut) with clients \"Cliente Prova 1..4\", demo phone numbers and Sposta (move), Annulla (cancel), Rimuovi blocco (remove block) actions.",
        caption: "The day’s agenda as the barber sees it. Demo data.",
      },
    },
  ],
  "fitness-intelligence": [
    {
      ...wide("coach-calendario"),
      it: {
        alt: "Calendario di Fitness Intelligence con dati di prova inventati: un anno di sedute come mappa di calore e contatori di continuità.",
        caption: "Il calendario: un anno di sedute come mappa di calore. Dati di prova inventati.",
      },
      en: {
        alt: "Fitness Intelligence calendar with invented demo data: a year of sessions as a heatmap and streak counters.",
        caption: "The calendar: a year of sessions as a heatmap. Invented demo data.",
      },
    },
    {
      ...wide("coach-esercizio"),
      it: {
        alt: "Pagina esercizio di Fitness Intelligence con dati di prova inventati: record di panca piana, massimale stimato e grafico del carico.",
        caption: "La pagina di un esercizio: record, massimale stimato e grafico del carico. Dati di prova inventati.",
      },
      en: {
        alt: "Fitness Intelligence exercise page with invented demo data: bench press records, estimated one-rep max and a load chart.",
        caption: "An exercise page: records, estimated one-rep max and a load chart. Invented demo data.",
      },
    },
  ],
};

export const isPortrait = (image: { width: number; height: number }) => image.height > image.width;

/** The screens of a project in one language. */
export function shotsOf(slug: string, lang: Lang) {
  return (gallery[slug] ?? []).map(({ src, width, height, ...text }) => ({ src, width, height, ...text[lang] }));
}

/** The picture that represents a project: its cover, or else its first landscape screen. */
export function imageOf(project: Project, lang: Lang) {
  return project.cover ?? shotsOf(project.slug, lang).find((shot) => !isPortrait(shot));
}
