// Journal en ajout seul (contrat événement) : un fichier JSON Lines par site et par mois. Un événement déjà présent
// (même id) n'est jamais réécrit ; un événement invalide est refusé. Plusieurs processus y écrivent (interface, inventaire
// horaire, crochets, garde avant commit, veille) : une écriture se fait sous un verrou, après lecture de ce que les autres
// ont ajouté depuis la précédente.
import fs from 'node:fs';
import path from 'node:path';
import { valider } from '../contrats/valider.js';
import { prendreVerrou } from '../commun.js';

// Attente au plus du verrou d'un autre écrivain (une écriture dure quelques millisecondes ; un premier import, des secondes).
const ATTENTE = 10e3;
const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export class Journal {
  constructor(donnees, site, { attente = ATTENTE } = {}) {
    this.racine = path.join(donnees, 'journal');
    this.verrou = path.join(donnees, 'journal.verrou');
    this.site = site;
    this.attente = attente;
    this.ids = new Set(); // identifiants du site déjà lus
    this.lus = new Map(); // par fichier du site, l'octet jusqu'où ils le sont (fin de ligne)
    this.illisibles = 0; // lignes illisibles vues par la dernière lecture
  }

  #fichiers(site = null) {
    if (!fs.existsSync(this.racine)) return [];
    const sites = site ? [site] : fs.readdirSync(this.racine);
    return sites.flatMap((s) => {
      const d = path.join(this.racine, s);
      return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.jsonl')).sort().map((f) => path.join(d, f)) : [];
    });
  }

  // Une ligne illisible (écriture interrompue, ou en cours dans un autre processus) est sautée, pas fatale : elle
  // arrêterait l'inventaire, l'import et la reprise. Elle se compte et se dit sur la sortie d'erreur.
  *lire({ site = null } = {}) {
    this.illisibles = 0;
    for (const f of this.#fichiers(site)) {
      for (const ligne of fs.readFileSync(f, 'utf8').split('\n')) {
        if (!ligne.trim()) continue;
        let e;
        try { e = JSON.parse(ligne); } catch { this.illisibles++; continue; }
        yield e;
      }
    }
    if (this.illisibles) this.#direIllisibles(this.illisibles);
  }

  // Les identifiants du site, complétés de ce qui s'est ajouté depuis la dernière lecture (tout, à la première). Une ligne
  // sans fin (écriture interrompue) attend la suivante, qui la termine.
  #connus() {
    let illisibles = 0;
    for (const f of this.#fichiers(this.site)) {
      const fd = fs.openSync(f, 'r'); let t; let debut;
      try {
        const { size } = fs.fstatSync(fd); debut = this.lus.get(f) ?? 0;
        if (size < debut) debut = 0; // remplacé par un plus court (une restauration) : relu en entier
        t = Buffer.alloc(size - debut); t = t.subarray(0, fs.readSync(fd, t, 0, t.length, debut));
      } finally { fs.closeSync(fd); }
      const fin = t.lastIndexOf(0x0a) + 1;
      for (const ligne of t.toString('utf8', 0, fin).split('\n')) {
        if (!ligne.trim()) continue;
        try { this.ids.add(JSON.parse(ligne).id); } catch { illisibles++; }
      }
      this.lus.set(f, debut + fin);
    }
    if (illisibles) this.#direIllisibles(illisibles);
    return this.ids;
  }

  #direIllisibles(n) { process.stderr.write(`holarch : ${n} ligne(s) illisible(s) dans le journal, sautée(s)\n`); }

  // Le verrou du journal, attendu `attente` ms au plus : au-delà, une erreur, et rien n'est écrit.
  #verrouiller() {
    for (const limite = Date.now() + this.attente; ;) {
      const v = prendreVerrou(this.verrou);
      if (!v.pris) return v;
      if (Date.now() >= limite) throw new Error(`journal tenu par le processus ${v.pris.pid ?? 'inconnu'} depuis plus de ${this.attente / 1000} s (${this.verrou}) : rien n’est écrit`);
      dormir(5 + Math.random() * 20);
    }
  }

  /** Ajoute les événements nouveaux ; renvoie { ajoutes, ignores, refuses: [{evenement, erreur}] }. */
  ajouter(evenements) {
    const r = { ajoutes: 0, ignores: 0, refuses: [] };
    const valides = [];
    for (const e of evenements) {
      const ev = { site: this.site, ...e };
      const erreur = valider('evenement', ev);
      if (erreur) r.refuses.push({ evenement: ev, erreur }); else valides.push(ev);
    }
    if (!valides.length) return r;
    const verrou = this.#verrouiller();
    try {
      const connus = this.#connus();
      const parMois = new Map(); const nouveaux = new Set();
      for (const ev of valides) {
        if (connus.has(ev.id) || nouveaux.has(ev.id)) { r.ignores++; continue; }
        nouveaux.add(ev.id);
        const mois = ev.at.slice(0, 7);
        if (!parMois.has(mois)) parMois.set(mois, []);
        parMois.get(mois).push(ev);
      }
      const d = path.join(this.racine, this.site);
      for (const [mois, evs] of parMois) {
        fs.mkdirSync(d, { recursive: true });
        // Après une écriture interrompue, le fichier ne finit pas par une fin de ligne : sans elle, le premier événement
        // ajouté se collerait à la ligne coupée et serait perdu avec elle.
        const f = path.join(d, `${mois}.jsonl`);
        fs.appendFileSync(f, (finSansRetour(f) ? '\n' : '') + evs.map((ev) => JSON.stringify(ev)).join('\n') + '\n');
        // Connu une fois écrit seulement : une écriture en échec se redit au passage suivant.
        for (const ev of evs) connus.add(ev.id);
        r.ajoutes += evs.length;
      }
    } finally { verrou.liberer(); }
    return r;
  }
}

function finSansRetour(f) {
  let fd;
  try {
    fd = fs.openSync(f, 'r'); const { size } = fs.fstatSync(fd);
    if (!size) return false;
    const b = Buffer.alloc(1); fs.readSync(fd, b, 0, 1, size - 1);
    return b[0] !== 0x0a;
  } catch { return false; } finally { if (fd !== undefined) fs.closeSync(fd); }
}
