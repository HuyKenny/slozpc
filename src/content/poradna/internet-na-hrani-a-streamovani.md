---
title: "Jaký internet na hraní a streamování: ping, upload a kabel"
description: "Jaký internet na hraní a streamování: proč rozhoduje ping a stabilita, kolik uploadu chce stream na YouTube, co cloudové hraní a proč kabel vyhraje nad Wi-Fi."
published: "2026-12-16"
updated: "2026-12-16"
image:
  src: /images/poradna/internet-na-hrani-a-streamovani-1200.webp
  alt: "Herní a streamovací stůl se dvěma monitory, počítačem, mikrofonem a světly"
  author: "Roberto Nickson"
  authorUrl: https://www.pexels.com/@rpnickson
  source: Pexels
  pageUrl: https://www.pexels.com/photo/black-flat-screen-computer-monitor-on-white-wooden-desk-7238759/
sources:
  - title: "YouTube – nastavení kodéku, bitrate a rozlišení pro živé přenosy"
    url: https://support.google.com/youtube/answer/2853702?hl=cs
  - title: "NVIDIA – systémové požadavky GeForce NOW"
    url: https://www.nvidia.com/en-us/geforce-now/system-reqs/
related: [jak-vybrat-herni-pocitac, jak-vybrat-zakladni-desku, jak-vybrat-procesor]
---

Přes svátky se hraje víc než jindy. Pod stromečkem přistane nová grafika, kámoši mají volno a večer se jede ranked až do rána. A pak přijde lag, rozpadlý stream nebo hra, která se stahuje půl dne. Většinou za to nemůže počítač, ale připojení: buď tarif, nebo cesta od routeru ke stolu. Projdeme, na čem při hraní a streamování opravdu záleží a co si ohlídat dřív, než začneš nadávat na servery.

## Rychlost stahování je na hraní to nejmenší

Samotná online hra přenáší překvapivě málo dat. Pozice hráčů, střely a události ve hře jsou malé balíčky, které stačí posílat rychle a pravidelně. Proto ti vysoký tarif sám o sobě lepší zážitek ve hře nedá. Rozdíl mezi 250 Mb/s a gigabitem v zápase nepoznáš.

Kde rychlost stahování poznáš, jsou **stahování a aktualizace her**. Tady si to můžeš spočítat sám: 100 GB je 800 000 megabitů. Při 100 Mb/s to dělá zhruba 8 000 sekund, tedy přes dvě hodiny. Při 1 Gb/s teoreticky kolem 13 minut. V praxi to bývá déle, protože servery obchodů s hrami a Wi-Fi doma plnou rychlost nedají vždycky. Pokud doma stahuje víc lidí najednou nebo kupuješ hry hlavně digitálně, rychlejší tarif má smysl. Na samotné hraní ne.

## Ping a jeho kolísání: tohle rozhoduje zápas

**Ping** (odezva, latence) je čas, za který data doletí na server a zpátky. Čím je nižší, tím dřív se tvůj výstřel nebo pohyb propíše do hry. U rychlých stříleček a bojovek je to znát nejvíc, u tahových her a MMO méně.

Ještě důležitější než samotné číslo je, **jestli ping kolísá**. Stabilních 30 ms se hraje líp než ping, který skáče mezi 15 a 120 ms. Kolísání (jitter) a ztracené pakety dělají přesně to, co znáš jako „teleportování“ protivníků, gumování postavy nebo kulky, které „neprošly“.

Odkud se špatný ping bere:

- **Technologie připojení.** Optika a kabelové sítě mívají nejnižší a nejstabilnější odezvu. Mobilní internet, 5G modem a bezdrátové připojení přes anténu bývají pomalejší v odezvě a víc kolísají podle počasí, vytížení buňky a signálu.
- **Vzdálenost serveru.** Server v Německu odpovídá rychleji než server v USA. Ve většině her si region vybíráš sám, tak ho nech na Evropě.
- **Přetížená linka doma.** Když někdo vedle stahuje hru nebo zálohuje fotky do cloudu, router začne pakety řadit do fronty a ping vyletí. Říká se tomu bufferbloat. Pomůže router s řízením provozu (QoS, SQM) nebo prostě kabel a domluva.
- **Wi-Fi.** O tom za chvíli, protože to je nejčastější viník.

## Upload: bez něj se stream rozpadne

Při hraní posíláš ven málo dat, při streamování hodně. Stream je video, které tvůj počítač v reálném čase posílá na server platformy, a na to potřebuješ **rychlost odesílání (upload)**. Tady se tarify liší nejvíc: optika mívá upload stejný jako download, kabelové a mobilní připojení výrazně nižší.

Pro představu, co chce YouTube. V nápovědě k živým přenosům (stav k 16. 12. 2026) doporučuje pro kodek H.264:

| Stream | Minimum | Doporučeno |
|---|---|---|
| 720p, 30 i 60 fps | 3 Mb/s | 8 Mb/s |
| 1080p, 30 fps | 5 Mb/s | 14 Mb/s |
| 1080p, 60 fps | 6 Mb/s | 17 Mb/s |

S kodeky AV1 nebo H.265 stačí méně, pro 1080p při 60 fps YouTube doporučuje 12 Mb/s. Ostatní platformy mají vlastní doporučení, většinou s nižším stropem, takže je dobré se podívat do nápovědy té, na které vysíláš.

Důležitá věc: tohle je bitrate samotného videa. Upload tarifu musí mít **rezervu**, protože ve stejnou chvíli běží hra, hlasový chat a cokoli dalšího v domácnosti. Rozumné je počítat s tím, že stream sebere nanejvýš zhruba polovinu až dvě třetiny naměřeného uploadu. Když ti test ukáže 10 Mb/s nahoru, 1080p v 60 fps s doporučeným bitrate prostě neutáhneš a stream se bude sekat. Sniž rozlišení nebo bitrate, ne kvalitu hry.

Kolik reálně potřebuje celá domácnost, když se k tomu dívá Netflix a někdo má videohovor, najdeš rozepsané na Jakyinternet.cz v přehledu [jakou rychlost internetu potřebuješ](https://jakyinternet.cz/poradna/jakou-rychlost-internetu-potrebuji/), včetně tabulky podle typu domácnosti.

## Cloudové hraní chce stabilní linku

Hraješ přes cloud a hra běží na serveru? Pak se role obrátí: stahuješ video ve vysoké kvalitě a každé zaváhání linky je hned vidět. NVIDIA u služby GeForce NOW uvádí jako požadavek **15 Mb/s pro 720p při 60 fps, 25 Mb/s pro 1080p při 60 fps a 45 Mb/s pro 4K při 120 fps**, k tomu odezvu do datacentra pod 80 ms. A rovnou doporučuje připojení kabelem, případně Wi-Fi v pásmu 5 GHz. U cloudu platí ještě víc než u klasického hraní, že rozhoduje stabilita, ne rekordní rychlost.

## Wi-Fi, nebo kabel?

Krátká odpověď: **na hraní a streamování kabel**, kdykoli to jde. Wi-Fi sdílí vzduch se sousedy, s mikrovlnkou, s telefony a se všemi dalšími zařízeními v bytě. Signál slábne přes zdi a stropy a zařízení se o vysílání střídají. Rychlost stahování přitom může v testu vypadat dobře, ale ping a ztráty paketů kolísají. Ethernetový kabel tyhle problémy prostě nemá.

Když kabel natáhnout nejde, máš tyhle možnosti, zhruba od nejlepší:

1. **Kabel podél lišty nebo pod kobercem.** Plochý kabel Cat 6 je levný a do pokoje vedle ho dostaneš za odpoledne. Na gigabit stačí i Cat 5e.
2. **Mesh nebo přístupový bod blízko stolu** propojený s routerem kabelem. Počítač pak jede přes Wi-Fi jen pár metrů.
3. **Pásmo 5 GHz (nebo 6 GHz u Wi-Fi 6E a 7)** místo 2,4 GHz. Na krátkou vzdálenost je rychlejší a méně zarušené, přes víc zdí ale slábne rychleji.
4. **Powerline adaptéry** po elektrické síti. Fungují různě podle rozvodů v domě, vyzkoušej je s možností vrácení.

A nezapomeň na stranu počítače. Většina desek má síťovou kartu, ale Wi-Fi jen některé (v názvu bývá „WIFI“). Pokud stavíš novou mašinu a kabel ke stolu nevede, hlídej to už při výběru: projdi [základní desky](/komponenty/zakladni-desky/) a podívej se do parametrů na bezdrátová připojení. Co dalšího na desce řešit, shrnuje článek [Jak vybrat základní desku](/poradna/jak-vybrat-zakladni-desku/).

## Streamuješ? Ohlídej i samotný počítač

Připojení je jedna půlka, druhá je, jestli počítač zvládne hru a kódování videa zároveň. Dnešní grafické karty mají hardwarový enkodér (NVIDIA NVENC, AMD a Intel vlastní obdobu), který video zakóduje bez velkého dopadu na FPS. Kódování procesorem (x264) může dát při stejném bitrate o něco lepší obraz, ale chce víc jader. Proto u sestav na streamování dává smysl procesor s 8 a více jádry, víc v článku [Jak vybrat procesor](/poradna/jak-vybrat-procesor/).

Hotové sestavy podle rozpočtu najdeš na stránce [Herní PC](/herni-pc/), vlastní si poskládáš v [PC konfigurátoru](/konfigurator/?ucel=gaming).

## Rychlý checklist před svátečním hraním

- Změř rychlost i ping **kabelem** u routeru a pak na místě, kde hraješ. Velký rozdíl znamená, že problém je ve Wi-Fi, ne v tarifu.
- Na stream koukej hlavně na **upload** a nech si rezervu.
- Ve hrách si vyber **evropský server**.
- Velké aktualizace pouštěj přes noc, ne v půlce zápasu.
- Když ping kolísá jen ve chvíli, kdy doma někdo stahuje, zapni v routeru QoS nebo SQM.
- Pokud naměřená rychlost dlouhodobě nesedí se smlouvou, změř to certifikovaným ČTÚ NetTestem a reklamuj, nebo zvaž jiného poskytovatele.

Dobrý internet na hraní tedy není ten s největším číslem v reklamě. Je to ten, který drží nízký a stabilní ping, má dost uploadu na tvůj stream a do počítače vede kabelem. Pak už zbývá jen trefovat.
