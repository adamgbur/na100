# Na100 – plánovač skúšok

Spustenie: dvojklik na `start.command` (otvorí http://localhost:5173), alebo v termináli
`python3 -m http.server 5173` v tomto priečinku.

Dáta sa ukladajú v prehliadači (localStorage). Zálohu urobíš v Nastaveniach → Údaje.

## Google Kalendár
Nastavenia → Google Kalendár. Potrebuješ vlastné OAuth Client ID (návod je priamo v appke).
Authorized JavaScript origin: `http://localhost:5173`.
Bez Client ID funguje export `.ics` (import do Google/Apple Kalendára).

## Ako plánovač funguje
- Čas na tému = odhad hodín × náročnosť × (1 − koľko už vieš).
- Po naučení témy sa plánuje opakovanie po 1, 3, 7 a 14 dňoch.
- Posledné dni pred skúškou: záverečné opakovanie (slabšie témy dostanú viac) + skúšobný test.
- Bloky sa striedajú medzi predmetmi (interleaving), rešpektujú denný limit, pevný rozvrh a udalosti z Google Kalendára.
- Po každom bloku povieš, ako ti to išlo – ťažké témy dostanú extra čas. Zmeškané bloky sa automaticky presunú.
- „Pripravenosť na skúške“ je predpoveď, ak plán dodržíš. Tlačidlo „Opraviť plán / Zlepšiť na 100 %“ vyskúša varianty a ukáže najmenšiu zmenu, ktorá stačí.
