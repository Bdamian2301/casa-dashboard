# Casa – dashboard pentru Home Assistant

Un panou de casă pentru Home Assistant, gândit pentru PC și pentru telefon: energie solară și baterie în timp real, facturi Hidroelectrica, termostate, camera tehnică (pompă de căldură, centrală, puffer, ACM), lumini, aer condiționat, mașină, grafice zilnice și bilanț lunar în lei. Totul se configurează din interfață, fără YAML.

*English summary at the end.*

![Casa pe PC](docs/desktop.png)

| Cardul se deschide în pagină | Tema deschisă |
|---|---|
| ![Card deschis](docs/desktop-card.png) | ![Tema deschisă](docs/desktop-light.png) |

| Telefon: plăci | Telefon: cardul se deschide de jos |
|---|---|
| ![Plăci](docs/phone-tiles.png) | ![Fereastră](docs/phone-sheet.png) |

![Grafice](docs/charts.png)

![Bilanț lunar](docs/balance.png)

*Capturile folosesc date de exemplu.*

## Ce arată

- **Fluxul de energie, live**: panouri, baterie, casă și rețea legate prin invertor; punctele merg în sensul în care circulă curentul, mai repede la putere mai mare.
- **Trei coloane pe ecrane late** (panou de cel puțin 1360 px): plăcile în stânga, cardul deschis în mijloc, alertele și ce urmează (programe, lumini, facturi, prognoza de mâine) în dreapta.
- **Consum pe surse**: cât din consumul de azi a venit din solar, baterie și rețea, cu producția și nivelul bateriei; lângă el, temperaturile camerelor.
- **Energie acum**: fluxul solar → casă / baterie / rețea, MPPT-uri, tensiunea rețelei, cât mai ține bateria, energia de azi și prognoza.
- **Facturi**: contractele Hidroelectrica și orice alți furnizori (de ex. din integrarea Utilități România), cu sold, scadență și ultima factură; placa arată soldul total de plată.
- **Termostate**: temperatura, temperatura setată, umiditatea și dacă zona cere căldură.
- **Camera tehnică**: puffer și ACM ca rezervoare, modul de încălzire, echipamentele (pornit / oprit, de cât timp, cât au mers azi).
- **Programe fixe** ținute pe un Shelly (componente virtuale), cu editor de ore.
- **Termostate** cu fereastră proprie: cadran, pas de 0,5°, moduri și graficul zilei de la 00:00.
- **Lumini exterior**, **aer condiționat** (orice entitate `climate`, cu consum pe priză), **dezumidificatoare**, **mașina** (prin OverDrive) și **dispozitive urmărite**.
- **Consumatori**: aparatele pe prize cu măsurare (uscător, mașină de spălat, lumini) plus tot ce are senzor de putere, cu stare (Rulează / Repaus / Gata), W acum, kWh azi și cât din consumul casei e măsurat.
- **Robot aspirator** (integrarea Dreame Vacuum): stare, baterie, curățenie pe camere, stație, consumabile și hartă.
- **Pompă de căldură** (opțional, prin Modbus): temperaturi, compresor și setările de tur și curbă climatică; apare doar dacă există entitățile de mai jos.
- **Invertor** (Deye prin Solarman): fereastră cu setările citite din invertor; modificările se scriu doar de un administrator, după confirmare.
- **Grafice pe zi** (de la 00:00, cu butoane **Azi / Ieri**): energie (consum, rețea, solar, baterie), baterie, tensiune rețea, puffer și ACM cu intervalele în care au mers echipamentele și termostatele, câte un grafic pe termostat.
- **Bilanț lunar** pe ultimele 12 luni: produs, consum, import, export, cost net și economie în lei, din prețurile de import și export introduse în Configurează → Energia de azi (din statisticile HA, fără senzori în plus).
- **Vremea** sus, cu prognoza pe 3 zile; la atingere se deschide [Clock Weather Card](https://github.com/pkissling/clock-weather-card), dacă e instalat din HACS (altfel fereastra standard).
- **Alerte** sus: dispozitive căzute, facturi aproape de scadență, baterie sau puffer sub prag.
- **Telefon și PC**: plăci cu starea pe iconiță; se colorează întreaga placă doar la un defect (roșu) sau când ceva cere atenție curând (galben). Încă o atingere pe placă închide cardul.
- **Fotografia casei** ca fundal, sub plăci ușor transparente.
- Română și engleză, cu comutator în pagină.

## Instalare

### Prin HACS (recomandat)

1. HACS → ⋮ → **Custom repositories** → adaugă `https://github.com/Bdamian2301/casa-dashboard`, tip **Integration**.
2. Caută **Casa Dashboard** → **Download**, apoi repornește Home Assistant.

### Manual

Copiază folderul `custom_components/casa_dashboard` în `/config/custom_components/` și repornește Home Assistant.

## Configurare

**Setări → Dispozitive și servicii → Adaugă integrare → Casa.** Integrarea găsește singură ce poate (invertorul Deye, vremea, termostatele, mașina OverDrive), iar restul se completează în cinci pași: General, Energie, Energia de azi, Încălzire, Factură și dispozitive. Orice se poate schimba mai târziu din **Configurează**.

Câmpurile cu liste se scriu câte un element pe linie:

```text
Termostate          Parter = climate.parter
                    Magazin = climate.magazin = sensor.releu_magazin     (al doilea: când cere căldură)
Echipamente         Centrala = switch.centrala = alerta = input_select.centrala_mod = input_text.centrala_motiv
                    Rezistență = switch.rezistenta = sensor.temp_acm = ACM
                    Pompă = switch.pompa = Tur = sensor.tur = Retur = sensor.retur       (mai mulți senzori, cu etichetă)
Programe fixe       Program 1 = L-V = switch.p1 = number.p1_start = number.p1_stop   (ore HHMM: 545 = 05:45)
Contracte           Acasă = 8001234567
Lumini exterior     Foișor = switch.foisor
Aer condiționat     Aer parter = climate.ac_parter
```

Pentru **bilanțul lunar** completează la pasul *Energia de azi* senzorii de import / export zilnic și prețurile (lei/kWh, cu TVA). Senzorii trebuie să aibă `state_class: total_increasing` (cei de la Deye au).

Lunile dinaintea statisticilor se scriu de mână; o lună scrisă de mână o înlocuiește pe cea din HA.

### Cardul pompei de căldură

Apare singur dacă există `sensor.pdc_tur`. Citește, dacă le ai: `sensor.pdc_retur`, `pdc_delta_t`, `pdc_temperatura_exterioara`, `pdc_puffer`, `pdc_frecventa_compresor`, `pdc_temperatura_refulare`, `pdc_temperatura_degivrare`, `pdc_mod_de_lucru`. Setările se pot schimba doar dacă există și `number.pdc_tur_fix`, `number.pdc_puffer_setat` și `number.pdc_curba_*` (`tur_maxim`, `tur_minim`, `exterior_minim`, `exterior_maxim`), doar de un administrator și după confirmare. Citirea și scrierea prin Modbus le faci tu, după manualul pompei tale; verifică registrele înainte să scrii în ele.

Panoul apare în bara laterală (**Casa**). Poți folosi și cardul `custom:casa-card` într-un dashboard Lovelace, de exemplu ca pagină implicită.

### Integrări pe care le folosește (opțional)

Casa doar afișează entități existente; folosește ce ai:

- un invertor (testat cu Deye), pentru energie;
- integrarea Hidroelectrica, pentru facturi;
- termostate și relee (testat cu Shelly);
- [OverDrive](https://github.com/yash-srivastava/Overdrive-release) prin MQTT, pentru mașină;
- orice entitate `climate`, pentru aer condiționat (testat cu Tuya Smart IR AC).

Automatizările (pompă de căldură după baterie, centrală, lumini apus / răsărit etc.) nu fac parte din integrare: fiecare casă le are pe ale ei. Panoul le arată starea și motivul, dacă le dai entitățile.

## Licență

MIT – vezi [LICENSE](LICENSE).

---

## English

**Casa** is a home dashboard panel for Home Assistant, built for desktop and phone: an animated live flow between solar, battery, house and grid, today's consumption by source, a three-column layout on wide screens, Hidroelectrica (Romania) and other utility bills, thermostats, a boiler room view (heat pump, gas boiler, buffer and hot-water tanks), outdoor lights, air conditioning, dehumidifiers, metered appliances, a Dreame robot vacuum card, an OverDrive car card, daily charts with Today / Yesterday, a 12-month balance in lei from your import and export prices, and a weather pop-up with Clock Weather Card (if installed). Everything is configured from the UI (Settings → Devices & services → Add integration → Casa). Install through HACS as a custom repository (type Integration) or copy `custom_components/casa_dashboard` to your config folder. Romanian and English, switchable on the page. MIT licensed.
