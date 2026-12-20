---
title: "Klonování disku na SSD. Jak přenést Windows i programy"
description: "Přenes systém ze starého disku na nový SSD bez nové instalace. Ověř velikost oddílů, správný směr kopírování i samostatné spuštění z nové jednotky."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/ssd-vs-hdd-1200.webp
  alt: "SSD disk NVMe vedle klasického pevného disku a CD"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/modern-and-vintage-data-storage-solutions-35147150/
sources:
  - title: "Kingston, klonování systémového disku pomocí Acronis True Image"
    url: "https://www.kingston.com/unitedkingdom/en/support/technical/acronis-download"
  - title: "Microsoft, přístup k obnovovacímu klíči BitLocker"
    url: "https://support.microsoft.com/cs-cz/windows/security/encryption/find-your-bitlocker-recovery-key"
  - title: "Seagate, kapacita úložiště"
    url: "https://www.seagate.com/gb/en/support/kb/storage-capacity-measurement-standards-002046en/"
related: [novy-disk-se-nezobrazuje, jak-velky-ssd-disk, m2-ssd-formaty-sloty-a-pcie]
---

Chceš po výměně disku zapnout počítač se stejnou plochou, aplikacemi a účty? Klonování celého systémového disku přenese i oddíly potřebné ke spuštění Windows. Obyčejné zkopírování obsahu jednotky C do složky na novém SSD je nezahrne.

**Klonování může smazat celý cílový disk.** Nejdřív udělej samostatnou zálohu důležitých souborů z obou disků a několik souborů ze zálohy otevři. U šifrovaného systému si připrav obnovovací klíč a zkontroluj podporu šifrování v použitém programu.

## Vejde se starý disk na nový?

Příklad s 1TB HDD, na kterém máš 320 GB dat, a novým 500GB SSD vypadá jednoduše. Klonovací program ale musí umět zmenšit příslušné oddíly a zachovat zaváděcí i obnovovací oddíl. Některé režimy vyžadují stejně velký nebo větší cíl bez ohledu na obsazené místo.

Pokud notebook obsahuje jen jeden slot, ověř předem kompatibilitu externího boxu. U disků M.2 musí podporovat [správné rozhraní](/poradna/m2-ssd-formaty-sloty-a-pcie/). Postup připojení starého a nového disku se může lišit podle nástroje výrobce.

## Jak nezaměnit zdroj a cíl

1. Opiš si model, kapacitu a poslední znaky sériového čísla obou jednotek. Nepotřebné externí disky odpoj.
2. V podporovaném klonovacím nástroji zvol přenos celého disku. Jako zdroj vyber původní systémovou jednotku.
3. Jako cíl označ nový SSD. Na poslední obrazovce zkontroluj směr a budoucí rozložení oddílů. Při jakékoli nejasnosti přenos zruš.
4. Během kopírování zajisti stabilní napájení a dodrž pokyny aplikace.

## První start po výměně

Po řádném vypnutí nech podle servisního postupu připojený jen nový systémový disk. Ověř přihlášení, restart, běžné aplikace a několik důležitých dokumentů. Ve Správě disků zkontroluj, zda se využila celá kapacita SSD.

Původní disk ponech beze změn, dokud nemáš jistotu, že nový systém funguje samostatně a samostatná záloha je čitelná.
