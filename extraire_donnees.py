"""Extrait les tables d'un document Grist (fichier .grist téléchargé) vers banc/donnees/db.json pour le banc d'essai.

Usage : python3 extraire_donnees.py mon_document.grist [--toutes]
  sans option : seulement les tables synchronisées depuis Démarches Simplifiées (Demarche_*, Sync_metadata)
  --toutes    : aussi les tables du widget (pour tester sur l'état réel du document)
Le fichier produit contient des données personnelles d'élèves : ne le partage pas, supprime-le après les tests.
"""
import json, sqlite3, sys, os

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    toutes = '--toutes' in sys.argv
    con = sqlite3.connect(sys.argv[1])
    tables = [r[0] for r in con.execute("SELECT tableId FROM _grist_Tables")]
    garder = [t for t in tables if toutes or t.startswith('Demarche_') or t == 'Sync_metadata']
    db = {}
    for t in garder:
        cur = con.execute(f'SELECT * FROM "{t}" ORDER BY id')
        cols = [d[0] for d in cur.description if not d[0].startswith('gristHelper_')]
        idx = [i for i, d in enumerate(cur.description) if not d[0].startswith('gristHelper_')]
        lignes = cur.fetchall()
        db[t] = {c: [l[i] for l in lignes] for c, i in zip(cols, idx)}
        print(f'{t} : {len(lignes)} lignes, {len(cols)} colonnes')
    sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'banc', 'donnees', 'db.json')
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    with open(sortie, 'w', encoding='utf-8') as f:
        json.dump(db, f, ensure_ascii=False)
    print('→', sortie)

if __name__ == '__main__':
    main()
