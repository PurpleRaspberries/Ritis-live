<!-- Beskriver hur man använder Ritis, hur projektet är uppbyggt och vanliga npm-kommandon. -->
# Ritis

Ritis är en enkel, barnvänlig ritapp byggd med React, TypeScript och Vite.

## Använda ritverktygen

- **Frihand** är valt från början: dra direkt på ritytan för att rita med pennan. Varje sammanhängande streck blir ett flyttbart objekt. Markera ett frihandsstreck eller en linje med **Flytta/markera** för att ändra färg och tjocklek; färgväljaren och tjockleksreglaget visas ovanför egenskapspanelen. Dra i linjens ändpunkter för att flytta dem separat.
- Under **Former** finns **Suddgummi**, **Färghink** och **Stämpel**. Dra suddgummit över objekt för att sudda delar av dem; bakgrunden påverkas inte. Färghinken färgar hela figuren eller en sluten frihandsform, eller bakgrunden om du trycker på en tom yta.
- Välj hjärta, stjärna, tass, kanin, katt, hund, enhörning, ballong eller hatt i egenskapspanelen och tryck på ritytan för att sätta en stämpel. Pennans tjockleksreglage styr stämpelns storlek och suddgummits bredd.
- När pennan är vald kan du välja vanlig, prickig, regnbågsfärgad eller glittrig pensel i egenskapspanelen. Penseltypen och suddningarna sparas i JSON och följer med vid bildexport.
- **Spegla ritningen** speglar nya drag och stämplar kring den streckade mittlinjen. Tryck igen för att stänga av speglingen; text, suddning och färghink speglas inte.
- Välj **Målarbilder** för att lägga till en blomma, ett hus, en raket, en fjäril, en fisk, en bil eller en dinosaurie utan att rensa ritningen. Färglägg delarna med färghinken.
- Välj **Rita efter streck** för att följa ett hjärta, en stjärna, ett hus, en fisk eller en blomma med pennan. Välj **Ta bort hjälpstrecken** i samma meny när du är klar; dina egna streck finns kvar. Hjälpstrecken sparas och exporteras tills du tar bort dem.
- Aktivt verktyg visas uppe till vänster. För figurer med flera färger visas delarnas färgväljare direkt i egenskapspanelen.
- När ett objekt är markerat visar **Visa fler egenskaper** dess position, storlek och rotation. Tryck igen för att dölja dem. Textobjekt ändrar storlek med textstorleken.
- Färgväljaren finns ovanför egenskapspanelen. När du markerar text kan du ändra textstorlek och välja mellan Arial, Comic Sans MS, Georgia och Courier New.
- Det valda typsnittet sparas i JSON-ritningar, anges i SVG-filer och ritas in i PNG- och JPEG-bilder.
- Webbläsarfliken visar **Ritis - Ny** för en osparad ritning. När en ritning öppnas eller sparas visas **Ritis - filnamn**, utan filändelse.
- Versionsnumret i **Om Ritis** hämtas från `UI_version.tmp` i repositoryts rot. Filen måste finnas med i Git för att bygget och publiceringen ska fungera.
- Öppna **Figurer** för att rita hjärta, kanin, katt, hund, regnbåge, moln, enhörning, sol, stjärna, pepparkaka, blomma eller blad.
- Kaninen använder en bild där kropp, rosa detaljer, lila detaljer och konturer kan färgas separat.
- Katten och hunden använder bilder där kropp, detaljer och konturer kan färgas separat.
- Enhörningen använder en bild med färgval för kroppen och bildens större färgområden. Rosa, lila och turkosa delar påverkar både man och svans; horn och hovar delar färg.
- Välj **Flytta/markera** för att markera och flytta objekt. Dra i en linjes ändpunkter för att ändra linjen. **Duplicera vald** skapar en förskjuten kopia av det markerade objektet (**Ctrl/Cmd+D**). **Ta bort vald sak** tar bort objektet.
- Dra ett storlekshandtag förbi objektets motsatta sida för att vända det vågrätt eller lodrätt. Linjer ändras med sina ändpunkter och textens storlek ändras i egenskapspanelen.
- När du ritar en ny figur kan du också vända den genom att dra åt vänster eller uppåt från startpunkten.
- Kopiera markerade objekt med **Ctrl/Cmd+C**, klistra in med **Ctrl/Cmd+V** och ta bort med **Delete** eller **Backspace**. Objekt kan klistras in mellan Ritis-flikar. Kortkommandona finns även under **Fler val → Hjälp**.
- Markera flera objekt med **Redigera → Markera flera** eller genom att hålla **Skift** nedtryckt medan du klickar. Välj **Gruppera markerade** i Redigera-menyn för att flytta, kopiera eller ta bort dem tillsammans. Välj **Dela upp grupp** för att markera objekten var för sig igen. Grupper sparas i JSON-ritningar.
- Zooma med reglaget längst ned till vänster och använd rullningslisterna för att förflytta dig i båda riktningarna. Hemknappen återställer zoomnivån.
- **Ångra** och **Gör om** återställer eller upprepar ändringar. Använd **Ctrl/Cmd+Z** för att ångra och **Ctrl/Cmd+Y** eller **Ctrl/Cmd+Shift+Z** för att göra om.
- **Börja om** frågar först om du vill rensa hela ritningen.
- Under **Fler val** kan du byta språk, välja lager och bakgrundsfärg eller göra bakgrunden genomskinlig. Använd **Spara / exportera** för att välja JSON, PNG, JPEG eller SVG i samma filruta. Du kan även öppna en tidigare sparad ritning och läsa mer om Ritis under **Om Ritis**.
- Bakgrundens färg och genomskinlighet sparas i ritningsfilen och återställs när den öppnas. PNG och SVG kan behålla transparensen; JPEG får vit bakgrund.

## Projektstruktur

- `index.html` och `src/main.tsx` startar appen och laddar den globala stilen.
- `src/App.tsx` håller appens tillstånd och kopplar samman verktygsfält, canvas och egenskapspanel.
- `src/components/` innehåller gränssnittets delar, inklusive dialoger för bakgrund, omstart och information om Ritis.
- `src/hooks/usePointerEvents.ts` hanterar ritning, markering, flytt och storleksändring.
- `src/utils/` innehåller hjälpfunktioner för koordinater samt import och export av ritningar.
- `src/types.ts` samlar gemensamma TypeScript-typer för verktyg, lager och former.
- `src/i18n.ts` och `src/additionalTranslations.ts` innehåller användartexter på svenska, engelska, tyska, danska, spanska, franska, portugisiska och förenklad kinesiska (mandarin).
- `src/index.css` innehåller globala stilar. `src/assets/` och `public/` innehåller statiska resurser.
- `vite.config.ts` och `tsconfig*.json` innehåller inställningar för byggverktyget och TypeScript.

## Kom igång

Från repositoryts rotmapp, installera appens beroenden och starta utvecklingsservern:

```sh
npm --prefix Ritis install
npm run dev
```

Kommandona kan också köras direkt inifrån mappen `Ritis`.

## Vanliga kommandon

- `npm run build` – typkontrollerar och bygger appen för produktion.
- `npm run lint` – kontrollerar koden med Oxlint.
- `npm test` – kör testerna för sparning och öppning av ritningar.
- `npm run preview` – visar den färdigbyggda appen lokalt.

## Publicera på GitHub Pages

Projektet byggs och publiceras automatiskt till GitHub Pages när ändringar skickas till `main`. Arbetsflödet finns i `.github/workflows/deploy-pages.yml`.

Aktivera GitHub Pages för repot under **Settings → Pages** och välj **GitHub Actions** som källa. När arbetsflödet har körts finns appen på https://purpleraspberries.github.io/Ritis/.

