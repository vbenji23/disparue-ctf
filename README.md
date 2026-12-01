
JE VOUS LAISSE LE LIENS WEB https://vbenji23.github.io/disparue-ctf/
# 🕵️ Disparue — CTF OSINT

> Léa, 24 ans, influenceuse voyage, ne donne plus de nouvelles depuis le 14 novembre.
> Sa sœur a signalé sa disparition. À toi de la retrouver… uniquement avec des sources ouvertes.

**Disparue** est un CTF d'**OSINT** (renseignement en sources ouvertes) jouable entièrement dans le navigateur.
Le joueur enquête dans un **mini-internet fictif** (sites en `.fic`) : réseaux sociaux, forum, archives du web, carte, fuites de données…

## 🎯 Ce que le joueur apprend
| Technique | Exemple dans le jeu |
|---|---|
| Texte alternatif & code source | une note oubliée dans l'attribut `alt` d'une photo |
| Métadonnées EXIF | GPS, date et commentaires cachés dans de vrais fichiers JPEG |
| Géolocalisation | coordonnées GPS → lieu sur une carte, nom d'un ferry sur une photo |
| Réutilisation de pseudos | retrouver un ancien compte de forum |
| Archives du web | lire un blog supprimé et un message effacé |
| Recherche d'image inversée | retrouver la version non recadrée d'une photo |
| Encodage | message en Base64 |
| Fuites de données & réutilisation de mots de passe | e-mail dans une fuite → connexion à un cloud |
| QR code | sticker sur un ordinateur portable |

**15 défis · 2 350 points**, du débutant (50 pts) au final (300 pts).

## ▶️ Jouer
- En ligne via GitHub Pages, ou en local :
```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```
Les images peuvent aussi être analysées avec `exiftool img/<fichier>.jpg`.

## 🛠️ Technique
- HTML / CSS / JavaScript pur, sans dépendance ni serveur
- Lecteur EXIF écrit à la main (parsing du segment APP1 / TIFF en JS)
- Flags vérifiés par **hash SHA-256** (implémenté en JS), jamais stockés en clair dans le code
- Images générées en Python (Pillow) avec de vraies métadonnées EXIF (`piexif`) et un vrai QR code

## ⚠️ Avertissement
Toutes les personnes, lieux, entreprises et sites sont **fictifs**. Ce CTF est pédagogique :
les techniques présentées ne doivent jamais être utilisées pour pister une personne réelle.
Il montre surtout **à quel point nos petites traces en ligne suffisent** à nous retrouver.

---
Projet réalisé par Benjamin Vincenti — Guardia Cybersecurity School
