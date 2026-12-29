// ============================================================
//  DEINE DIALOGE: Nur diese Datei änderst du für neue Szenen.
//
//  { karte: "Text" }               große Texttafel (gut als Hook)
//  { wer: "mia", text: "Hallo" }   Figur spricht
//  { alle: "meeting" }             alle gehen zum Tisch
//  { alle: "platz" }               alle gehen zurück
//  { pause: 1 }                    1 Sekunde warten
//
//  Figuren: mia, tom, lea, rene
//  Wie lange ein Text steht, wird automatisch berechnet.
//  Eigene Länge in Sekunden: { wer: "tom", text: "Hi", dauer: 4 }
// ============================================================

window.SZENEN = [
  {
    titel: "Der Werbespruch",
    schritte: [
      { karte: "Ich habe 3 Mitarbeiter eingestellt. Keiner davon ist echt." },
      { wer: "mia", text: "Neue Idee! Meeting!" },
      { alle: "meeting" },
      { wer: "mia", text: "Unser Slogan: Nie wieder Rückenschmerzen!" },
      { wer: "rene", text: "Stopp. Das kann keiner versprechen." },
      { wer: "tom", text: "Wie wäre: Zeit für dich und deinen Rücken?" },
      { wer: "rene", text: "Ehrlich. Freigegeben!" },
      { alle: "platz" },
      { karte: "Die Massage mache ich weiterhin selbst." }
    ]
  },
  {
    titel: "Die Anfrage",
    schritte: [
      { karte: "Wenn KI meine Termine plant..." },
      { wer: "tom", text: "Neue Anfrage: Massage am Samstag!" },
      { wer: "lea", text: "Samstag, 10 Uhr ist frei." },
      { wer: "mia", text: "Ich poste das sofort!" },
      { alle: "meeting" },
      { wer: "lea", text: "Mia. Das ist EIN Termin." },
      { wer: "mia", text: "Dann ist er eben exklusiv!" },
      { wer: "rene", text: "Zurück an die Arbeit." },
      { alle: "platz" },
      { karte: "Mein KI-Team. Nur eine Demo. Noch." }
    ]
  }
];
