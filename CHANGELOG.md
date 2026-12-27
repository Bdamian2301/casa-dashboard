# Noutăți

## 0.43.4

**Corecturi**
- Cardurile se deschid din nou la atingere. După o redesenare a paginii (de exemplu la schimbarea limbii), o atingere era numărată de două ori și cardul se închidea imediat.
- Din aceeași cauză, unele butoane puteau trimite comanda dublu, de exemplu „+” la aerul condiționat. Acum fiecare atingere se numără o singură dată.

## 0.43.3

**Aspect nou**
- Fluxul de energie live, animat: solar, baterie, casă, rețea și invertor.
- Pe ecrane late, trei coloane: plăci, cardul deschis, alerte și „Urmează”.
- Cardul se deschide în pagină; încă o atingere pe placă îl închide.
- Fotografia casei devine fundalul paginii, iar tema închisă e gri-albăstrui, nu neagră.
- Culorile plăcilor semnalează doar ce contează: roșu la defect, galben când ceva cere atenție curând.
- Pe telefon: vremea sub fotografie, alertele pe un rând care se derulează.

**Funcții noi**
- „Consum pe surse” și temperaturile camerelor, direct pe pagină.
- Lista „Urmează”: programe, lumini, facturi, prognoza de mâine.
- Facturi de la mai mulți furnizori, nu doar Hidroelectrica.
- Fereastră pentru fiecare termostat, cu cadran și graficul zilei.
- Consumatori pe prize cu măsurare, robot aspirator (Dreame), dezumidificatoare.
- Fereastră pentru setările invertorului Deye (Solarman).
- Card pentru pompa de căldură prin Modbus, dacă există entitățile (vezi README).
- Mai mulți senzori pe rândul unui echipament.

**Corecturi**
- Procentul din surse proprii ține cont de tot ce intră în casă, nu doar de import.
- Presiunea roților se compară pe aceeași punte; o diferență mică e avertisment, nu defect.
- Mașina parcată apare în repaus, cu ora ultimelor date primite de la ea.
- O lună scrisă de mână în bilanț o înlocuiește pe cea din statisticile HA.
- Starea echipamentului nu mai iese din rând pe telefon.
