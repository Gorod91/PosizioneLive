# Copertura delle ZTL in OpenStreetMap

Aree `boundary=limited_traffic_zone`: **232** (175 con nome, 83 con orari in qualche tag dell'area).

Strade per auto dentro le aree: **8821**. Con divieto a orario (`*:conditional`): **2180** (25%). Con solo divieto fisso (no/private/permit/destination...): **2836** (32%).

Aree con almeno metà delle strade con orario: **29** su 199. Aree dove nessuna strada ha un divieto: **55**.

In tutto l'estratto: 2672179 strade per auto, 5560 con divieto a orario, 45085 con divieto fisso.

## Valori più comuni dei divieti a orario

| quante | tag |
|---:|---|
| 589 | `motor_vehicle:conditional=no @ (Mo-Fr 07:30-10:30); yes @ permit` |
| 473 | `vehicle:conditional=yes @ (Mo-Th 08:00-20:00; May 01-Oct 31 Fr 08:00-24:00; May 01-Oct 31 Sa 00:00-06:00,20:00` |
| 178 | `access:conditional=no @ (Nov-May)` |
| 142 | `motor_vehicle:conditional=yes @ (Mo-Fr 10:00-14:30, 16:00-18:00; Sa,Su,PH 10:00-14:30)` |
| 112 | `motor_vehicle:conditional=permit @ (Mo-Sa 00:00-02:00, 11:00-15:30, 17:00-24:00; Su, PH 00:00-02:00,10:00-24:00)` |
| 111 | `access:conditional=no @ (Nov-Apr)` |
| 108 | `motor_vehicle:conditional=yes @ permit_holder` |
| 95 | `vehicle:conditional=yes @ (09:00-10:30,19:00-24:00)` |
| 92 | `motor_vehicle:conditional=private @ (Su,PH 10:00-12:00,14:00-19:00, Mar Su[-1] +4 days-Oct Su[-1] -1 day Th,Fr,Sa 21` |
| 82 | `motor_vehicle:conditional=yes @ (Mo-Fr 6:00-21:00)` |
| 78 | `vehicle:conditional=yes @ (07:00-15:30,17:00-21:00)` |
| 67 | `motor_vehicle:conditional=yes @ (fuel=electric)` |
| 61 | `motor_vehicle:conditional=no @ (Mo-Fr 08:00-20:00)` |
| 59 | `vehicle:conditional=yes @ (disabled; emergency; delivery; private; permit)` |
| 53 | `motor_vehicle:conditional=no @ (Apr 01-Sep 30: Mo-Sa 00:00-06:00,20:00-24:00; Apr 01-Sep 30: Su,PH 00:00-24:00)` |
| 49 | `motorcar:conditional=no @ (07:30-18:30)` |
| 48 | `vehicle:conditional=yes @ (09:00-24:00)` |
| 41 | `motor_vehicle:conditional=no @ (Mo-Su 23:00-06:00)` |
| 39 | `motor_vehicle:conditional=permit @ (Apr-Oct: Mo-Fr 00:00-05:30,20:30-24:00; Apr-Oct: Th 09:00-14:00; Apr-Oct: Sa 00:` |
| 38 | `motor_vehicle:conditional=no @ (Mo-Sa 07:30-13:30 AND (Jan 01-Jun 30))` |
| 38 | `motor_vehicle:conditional=yes @ (10:00-13:00;16:00-19:30)` |
| 37 | `vehicle:conditional=private @ (Mo-Fr 21:00-02:00; Sa 14:00-24:00; Su,PH)` |
| 37 | `vehicle:conditional=delivery @ (04:00-11:00)` |
| 36 | `access:conditional=no @ flooding` |
| 34 | `motor_vehicle:conditional=no @ (Jun-Oct 10:00-24:00)` |
| 34 | `access:conditional=no @ (10:00-12:00,16:00-18:00)` |
| 32 | `motor_vehicle:conditional=no @ 2024 Jul 10 - 2024 Sep 10 09:30-16:00` |
| 32 | `motor_vehicle:conditional=private @ (Su 08:00-20:00)` |
| 31 | `vehicle:conditional=no @ (Sa 00:00-16:00)` |
| 31 | `motor_vehicle:conditional=no @ (Jul-Sep Th 00:00-24:00; Dec-Apr)` |
| 31 | `access:conditional=no @ (Oct-May)` |
| 31 | `motor_vehicle:conditional=permit @ (Apr 1-Oct 25 AND PH,Su AND 10:00-13:00,19:30-06:00; Apr 1-Oct 25 AND 19:30-06:00` |
| 30 | `access:conditional=no @ (21:00-6:00)` |
| 29 | `access:conditional=no @ (Oct-Jun)` |
| 29 | `access:conditional=delivery @ (Mo-Sa 10:30-12:30)` |
| 28 | `motor_vehicle:conditional=delivery @ (weight>5)` |
| 26 | `motor_vehicle:conditional=yes @ 20:00-07:00` |
| 26 | `motor_vehicle:conditional=destination @ (09:00-17:00)` |
| 26 | `access:conditional=no @ (Nov-May); no @ (20:00-07:00)` |
| 25 | `access:conditional=no @ winter` |

## Aree ZTL (le più grandi per numero di strade)

| area | oggetto OSM | orari sull'area | strade | con orario | solo fisso | nessun divieto | % orario | posizione |
|---|---|---|---:|---:|---:|---:|---:|---|
| ZTL Diurna Centro Storico | r2459882 | sì | 792 | 0 | 34 | 758 | 0% | 41.9015,12.4829 |
| ZTL Centrale | r19152960 | sì | 615 | 603 | 0 | 12 | 98% | 45.0687,7.6833 |
| ZTL Centrale | r14436012 | sì | 573 | 464 | 5 | 104 | 81% | 38.1154,13.3619 |
| ZTL Notturna Centro Storico | r2573034 | sì | 462 | 0 | 18 | 444 | 0% | 41.9012,12.4769 |
| ZTL Settore B | r18951380 | sì | 398 | 0 | 305 | 93 | 0% | 43.7755,11.2569 |
| ZTL Bologna - Centro Storico | r19164209 | sì | 373 | 29 | 49 | 295 | 8% | 44.4936,11.3440 |
| ZTL Lecce | r20670025 | sì | 267 | 74 | 192 | 1 | 28% | 40.3536,18.1701 |
| Zona a Traffico Limitato di Verona | w1346972386 | sì | 205 | 197 | 7 | 1 | 96% | 45.4424,10.9962 |
| ZTL B | r19549370 | no | 188 | 0 | 182 | 6 | 0% | 43.8443,10.5069 |
| (senza nome) | w1276457113 | no | 167 | 0 | 146 | 21 | 0% | 45.1851,9.1542 |
| ZTL Notturna Trastevere | r2691714 | sì | 158 | 0 | 5 | 153 | 0% | 41.8903,12.4683 |
| ZTL Zona A e B | r19152919 | no | 153 | 61 | 59 | 33 | 40% | 45.4054,11.8754 |
| ZTL Diurna Trastevere | r2572441 | sì | 149 | 0 | 5 | 144 | 0% | 41.8907,12.4678 |
| (senza nome) | w1347354301 | no | 139 | 0 | 108 | 31 | 0% | 45.1580,10.7930 |
| ZTL Settore O | r18951382 | sì | 127 | 0 | 115 | 12 | 0% | 43.7655,11.2472 |
| ZTL della Città Vecchia | r21044253 | sì | 126 | 0 | 118 | 8 | 0% | 41.1290,16.8695 |
| (senza nome) | w1276504537 | no | 114 | 1 | 98 | 15 | 1% | 45.0511,9.6947 |
| ZTL A "Garibaldi" | r1529740 | no | 111 | 0 | 110 | 1 | 0% | 44.8370,11.6156 |
| ZTL Siracusa | r14425414 | sì | 110 | 110 | 0 | 0 | 100% | 37.0605,15.2946 |
| ZTL Monopoli | r20670228 | sì | 110 | 0 | 62 | 48 | 0% | 40.9526,17.3042 |
| ZTL B "Medioevale" | r1529743 | no | 108 | 0 | 107 | 1 | 0% | 44.8321,11.6227 |
| ZTL Sassari | r14411935 | no | 105 | 93 | 9 | 3 | 89% | 40.7266,8.5614 |
| ZTL Settore A | r18951381 | sì | 103 | 0 | 103 | 0 | 0% | 43.7717,11.2548 |
| ZTL Zona 2 | r19457325 | sì | 98 | 0 | 1 | 97 | 0% | 44.7984,10.3298 |
| Zona a Traffico Limitato | r19515726 | no | 93 | 0 | 1 | 92 | 0% | 40.7484,14.4965 |
| ZTL Centro Antico | r19164566 | no | 87 | 0 | 2 | 85 | 0% | 40.8499,14.2566 |
| Zona a Traffico Limitato | r4198059 | no | 85 | 63 | 15 | 7 | 74% | 42.5623,12.6469 |
| Zona a Traffico Limitato | r21710224 | no | 78 | 0 | 34 | 44 | 0% | 45.8099,9.0828 |
| Centro storico | r21952429 | no | 77 | 30 | 2 | 45 | 39% | 40.5345,17.4292 |
| Zona a Traffico Limitato | r17075438 | no | 75 | 0 | 73 | 2 | 0% | 44.6982,10.6303 |
| (senza nome) | w1420376662 | no | 75 | 0 | 74 | 1 | 0% | 45.6661,12.2456 |
| (senza nome) | r19430980 | no | 75 | 0 | 74 | 1 | 0% | 45.6661,12.2456 |
| ZTL C | r19549417 | no | 71 | 0 | 5 | 66 | 0% | 43.8429,10.5071 |
| ZTL Centro Storico | r19186663 | no | 70 | 2 | 62 | 6 | 3% | 46.0684,11.1231 |
| ZTL Notturna Testaccio | r2573007 | sì | 66 | 0 | 0 | 66 | 0% | 41.8794,12.4748 |
| ZTL Castello | r14402165 | no | 61 | 48 | 11 | 2 | 79% | 39.2186,9.1159 |
| ZTL Villanova | w1082415584 | no | 58 | 53 | 0 | 5 | 91% | 39.2219,9.1195 |
| ZTL Tridente | r2459883 | sì | 55 | 0 | 3 | 52 | 0% | 41.9064,12.4798 |
| Zona a Traffico Limitato | r21913303 | sì | 53 | 0 | 0 | 53 | 0% | 45.8512,9.2795 |
| ZTL Zona 1 | r19457676 | sì | 53 | 1 | 0 | 52 | 2% | 44.8041,10.3299 |
| (senza nome) | w1535641014 | no | 53 | 0 | 37 | 16 | 0% | 45.5380,10.2212 |
| ZTL Verde Erice | r21222482 | no | 50 | 0 | 0 | 50 | 0% | 38.0376,12.5871 |
| ZTL Zona B | r19160454 | sì | 49 | 46 | 0 | 3 | 94% | 43.8823,11.0952 |
| ZTL Tarsia - Pignasecca - Dante | r19164565 | no | 46 | 5 | 2 | 39 | 11% | 40.8491,14.2454 |
| ZTL Centro Storico | r18957554 | no | 46 | 0 | 35 | 11 | 0% | 43.9332,10.9155 |
| ZTL Centro | r19160409 | no | 45 | 0 | 9 | 36 | 0% | 43.8839,10.7722 |
| ZTL Centro Storico | w1559042949 | no | 44 | 0 | 41 | 3 | 0% | 40.8850,17.1690 |
| ZTL Villaggio Scolastico | r20729298 | no | 40 | 38 | 0 | 2 | 95% | 43.6713,10.6403 |
| ZTL Sarteano | w1565036059 | no | 39 | 1 | 20 | 18 | 3% | 42.9903,11.8685 |
| Zona a Traffico Limitato di Verona | w1346971350 | sì | 38 | 35 | 3 | 0 | 92% | 45.4372,10.9987 |
| Ztl del Centro Storico | r21051514 | no | 36 | 6 | 1 | 29 | 17% | 41.0819,16.7810 |
| (senza nome) | w1535641016 | no | 35 | 0 | 20 | 15 | 0% | 45.5398,10.2278 |
| Zona Traffico Limitato | w1489087284 | sì | 34 | 34 | 0 | 0 | 100% | 41.3205,16.2837 |
| (senza nome) | w1470018862 | no | 32 | 1 | 4 | 27 | 3% | 44.2859,11.8824 |
| ZTL Gravina in Puglia | r20670093 | sì | 31 | 0 | 0 | 31 | 0% | 40.8172,16.4150 |
| ZTL Esterna | r19556806 | no | 31 | 0 | 0 | 31 | 0% | 45.0004,7.6844 |
| (senza nome) | w1418879058 | sì | 31 | 14 | 17 | 0 | 45% | 44.1043,9.8232 |
| ZTL:Navigli | r20102559 | no | 30 | 11 | 2 | 17 | 37% | 45.4498,9.1741 |
| ZTL Sirmione | r19456915 | no | 30 | 0 | 23 | 7 | 0% | 45.4972,10.6056 |
| Zona D | r19879439 | sì | 28 | 3 | 0 | 25 | 11% | 43.5487,10.3077 |
| (senza nome) | w1277848686 | no | 28 | 0 | 24 | 4 | 0% | 45.1354,10.0223 |
| ZTL Zona A | r14400464 | no | 27 | 26 | 0 | 1 | 96% | 40.9232,9.4993 |
| ZTL Rossa Erice | r21222483 | sì | 27 | 0 | 0 | 27 | 0% | 38.0375,12.5869 |
| (senza nome) | r19599998 | no | 27 | 1 | 25 | 1 | 4% | 42.5530,11.1344 |
| ZTL Fano - Sottozona B | w1429395163 | no | 25 | 0 | 0 | 25 | 0% | 43.8444,13.0147 |
| ZTL 1 Esterna | r14407820 | no | 24 | 18 | 1 | 5 | 75% | 39.0100,9.0019 |
| (senza nome) | w1535641012 | sì | 24 | 0 | 19 | 5 | 0% | 45.5406,10.2167 |
| ZTL Marina | r14402156 | no | 23 | 22 | 0 | 1 | 96% | 39.2148,9.1141 |
| ZTL Centro Storico | r19411716 | sì | 23 | 0 | 8 | 15 | 0% | 45.5677,9.9984 |
| Zona a Traffico e Velocità Limitate "Marina Nord" | w1562964064 | no | 22 | 2 | 20 | 0 | 9% | 44.1059,9.8092 |
| Zona C | r19879335 | sì | 22 | 0 | 0 | 22 | 0% | 43.5500,10.3119 |
| ZTL Lancianovecchia | w1418888669 | sì | 22 | 0 | 0 | 22 | 0% | 42.2327,14.3913 |
| ZTL Centro storico di Ponte di Legno | w1569164792 | no | 22 | 0 | 19 | 3 | 0% | 46.2596,10.5096 |
| (senza nome) | w1518692658 | no | 22 | 0 | 7 | 15 | 0% | 44.0653,12.5643 |
| ZTL:Navigli | w1467465662 | no | 21 | 11 | 2 | 8 | 52% | 45.4490,9.1747 |
| ZTL Zona 3 | r19457327 | sì | 21 | 0 | 1 | 20 | 0% | 44.8028,10.3209 |
| Castelfranco Veneto | w1573886624 | sì | 21 | 1 | 1 | 19 | 5% | 45.6714,11.9260 |
| (senza nome) | w1346974186 | no | 21 | 0 | 21 | 0 | 0% | 45.1640,10.7930 |
| (senza nome) | w1535641017 | sì | 20 | 0 | 13 | 7 | 0% | 45.5379,10.2257 |
| ZTL Settore 3 | r20161182 | sì | 18 | 0 | 16 | 2 | 0% | 44.7705,10.7780 |
| ZTL Via Milano Lerici | w1524892946 | sì | 17 | 0 | 9 | 8 | 0% | 44.0856,9.8954 |
| ZTL Centro Storico | r19164262 | no | 17 | 0 | 11 | 6 | 0% | 45.3630,9.6872 |
| ZTL Area B | r19456994 | sì | 17 | 0 | 3 | 14 | 0% | 43.5648,11.5302 |
| Zona A notturna | w1453425827 | sì | 16 | 15 | 0 | 1 | 94% | 43.5542,10.3061 |
| ZTL Lazise | w1524749943 | no | 16 | 0 | 4 | 12 | 0% | 45.5051,10.7331 |
| (senza nome) | w1535641020 | no | 16 | 0 | 1 | 15 | 0% | 45.5441,10.2171 |
| ZTL C "Ercole I D'Este" | r1529739 | no | 15 | 0 | 13 | 2 | 0% | 44.8408,11.6198 |
| (senza nome) | w1535641006 | sì | 15 | 0 | 11 | 4 | 0% | 45.5360,10.2167 |
| ZTL Zona C | r14400465 | no | 14 | 12 | 1 | 1 | 86% | 40.9240,9.5026 |
| ZTL Monza | w1287599734 | no | 14 | 0 | 1 | 13 | 0% | 45.5842,9.2754 |
| ZTL Fano - Zona C | w1429395165 | no | 14 | 0 | 0 | 14 | 0% | 43.8432,13.0178 |
| ZTL Desenzano | w1524743661 | sì | 14 | 0 | 0 | 14 | 0% | 45.4705,10.5400 |
| ZTL Bologna - Zona Università | r19695618 | no | 13 | 0 | 12 | 1 | 0% | 44.4971,11.3515 |
| Pitigliano ZTL zona A | w1117478761 | no | 13 | 0 | 0 | 13 | 0% | 42.6339,11.6659 |
| ZTL Poetto | r14404159 | no | 12 | 0 | 12 | 0 | 0% | 39.2011,9.1620 |
| ZTL Bologna - Zona T | w1090956343 | sì | 12 | 8 | 3 | 1 | 67% | 44.4956,11.3425 |
| Castelletto | w584700341 | no | 12 | 0 | 0 | 12 | 0% | 44.4132,8.9331 |
| (senza nome) | w1535641008 | sì | 12 | 0 | 8 | 4 | 0% | 45.5379,10.2148 |
| (senza nome) | w1347349197 | no | 12 | 0 | 4 | 8 | 0% | 45.1562,10.7981 |
| (senza nome) | w1346974425 | no | 12 | 0 | 11 | 1 | 0% | 45.1619,10.7973 |
| centro storico | w1524393724 | no | 11 | 0 | 0 | 11 | 0% | 45.5932,7.3884 |
| Zona A H24 | r19878714 | no | 11 | 0 | 4 | 7 | 0% | 43.5538,10.3087 |
| ZTL Via Gozzano 1ª Lerici | w1524892945 | sì | 11 | 0 | 0 | 11 | 0% | 44.0884,9.8934 |
| ZTL Nord | r19525024 | sì | 11 | 0 | 0 | 11 | 0% | 43.6772,10.5495 |
| ZTL Borgo | w1418888670 | sì | 11 | 0 | 0 | 11 | 0% | 42.2291,14.3894 |
| Zona a Traffico Limitato di Moena | w1426723112 | no | 10 | 0 | 6 | 4 | 0% | 46.3765,11.6609 |
| Zona a Traffico Limitato | r21860702 | no | 10 | 0 | 8 | 2 | 0% | 45.8404,9.0777 |
| ZTL Settore 1 | r20161181 | sì | 10 | 0 | 9 | 1 | 0% | 44.7716,10.7809 |
| ZTL Fano - Sottozona Lido Estiva | w1434334994 | no | 10 | 0 | 1 | 9 | 0% | 43.8497,13.0140 |
| ZTL Bologna - ZTLS Pratello-San Francesco | w1181836696 | no | 10 | 0 | 10 | 0 | 0% | 44.4953,11.3330 |
| (senza nome) | w1535641019 | sì | 10 | 0 | 9 | 1 | 0% | 45.5366,10.2266 |
| Zona a Traffico Limitato di Polpet | w1013198769 | sì | 9 | 0 | 9 | 0 | 0% | 46.1855,12.2805 |
| Zona E | r19879720 | sì | 9 | 3 | 0 | 6 | 33% | 43.5513,10.3063 |
| ZTL:Navigli | w1467465664 | no | 9 | 0 | 0 | 9 | 0% | 45.4490,9.1775 |
| ZTL Centro storico di Ponte di Legno | w1569164793 | no | 9 | 0 | 5 | 4 | 0% | 46.2606,10.5094 |
| (senza nome) | w1533512920 | sì | 9 | 2 | 1 | 6 | 22% | 44.3778,9.8828 |
| ZTL Stampace Basso | w1082381674 | no | 8 | 7 | 1 | 0 | 88% | 39.2196,9.1067 |
| ZTL Monselice | r21776069 | sì | 8 | 0 | 2 | 6 | 0% | 45.2418,11.7509 |
| ZTL Centro Storico | r19411822 | no | 8 | 0 | 0 | 8 | 0% | 45.4209,11.2487 |
| ZTL A | r19549900 | no | 8 | 0 | 4 | 4 | 0% | 43.8432,10.5041 |
| (senza nome) | w1535641010 | sì | 8 | 0 | 3 | 5 | 0% | 45.5410,10.2137 |
| ZTL Punta Secca | r14435103 | no | 7 | 7 | 0 | 0 | 100% | 36.7879,14.4936 |
| (senza nome) | w1537740937 | no | 7 | 0 | 0 | 7 | 0% | 44.1379,9.9305 |
| (senza nome) | w1347356175 | no | 7 | 0 | 0 | 7 | 0% | 45.1524,10.7963 |
| ZTL Viale Libertà | r19525136 | sì | 6 | 0 | 0 | 6 | 0% | 45.7059,9.8726 |
| ZTL Sud | r19525025 | no | 6 | 0 | 0 | 6 | 0% | 43.6760,10.5499 |
| ZTL Galleria Primacina Lerici | w1524892942 | sì | 6 | 2 | 0 | 4 | 33% | 44.0803,9.9136 |
| Z.T.L. 1 | r21381011 | sì | 6 | 0 | 0 | 6 | 0% | 45.4624,8.7205 |
| (senza nome) | w1535641007 | sì | 6 | 0 | 6 | 0 | 0% | 45.5378,10.2121 |
| ZTL Settore 4 | r20161157 | sì | 5 | 0 | 5 | 0 | 0% | 44.7721,10.7786 |
| ZTL Morelli - Filangieri - Mille | r19164567 | no | 5 | 0 | 0 | 5 | 0% | 40.8356,14.2428 |
| ZTL Interna | r19556808 | sì | 5 | 0 | 0 | 5 | 0% | 45.0008,7.6846 |
| ZTL Fano - Sottozona D | w1429395167 | no | 5 | 0 | 0 | 5 | 0% | 43.8415,13.0188 |
| ZTL Centro Abitato Tellaro | w1524869600 | no | 5 | 0 | 5 | 0 | 0% | 44.0589,9.9296 |
| ZTL 2 Centro | r14407819 | no | 5 | 2 | 0 | 3 | 40% | 39.0112,9.0024 |
| Borgo marinaro Vernazzola | w584692922 | no | 5 | 0 | 0 | 5 | 0% | 44.3919,8.9793 |
| (senza nome) | w1277846134 | no | 5 | 0 | 5 | 0 | 0% | 45.1352,10.0184 |
| Zona a Traffico Limitato di Verona | w1346972708 | sì | 4 | 4 | 0 | 0 | 100% | 45.4413,10.9909 |
| Zona a Traffico Limitato | r21861073 | sì | 4 | 4 | 0 | 0 | 100% | 45.7573,9.0760 |
| Zona B | w1453431849 | no | 4 | 0 | 1 | 3 | 0% | 43.5519,10.3099 |
| ZTL Fano - Sottozona Porto Estiva | w1434334995 | no | 4 | 0 | 1 | 3 | 0% | 43.8494,13.0153 |
| ZTL Fano - Sottozona C | w1429395164 | no | 4 | 0 | 0 | 4 | 0% | 43.8445,13.0153 |
| ZTL Centro Storico | r14400850 | sì | 4 | 4 | 0 | 0 | 100% | 40.5582,8.3136 |
| ZTL Centro Mestre | w1466798549 | no | 4 | 0 | 4 | 0 | 0% | 45.4912,12.2432 |
| ZTL Centrale | r19556807 | sì | 4 | 0 | 0 | 4 | 0% | 45.0008,7.6846 |
| ZTL Area A | r19456993 | sì | 4 | 0 | 2 | 2 | 0% | 43.5649,11.5303 |
| (senza nome) | w1277851749 | no | 4 | 0 | 4 | 0 | 0% | 45.1320,10.0248 |
| (senza nome) | w1277849728 | no | 4 | 0 | 4 | 0 | 0% | 45.1394,10.0209 |
| (senza nome) | w1277849636 | no | 4 | 0 | 4 | 0 | 0% | 45.1391,10.0185 |
| ZTL Via Bagnara Lerici | w1524892947 | sì | 3 | 0 | 1 | 2 | 0% | 44.0866,9.8923 |
| ZTL Fano - Sottozona Lido | w1434334990 | no | 3 | 0 | 0 | 3 | 0% | 43.8507,13.0133 |
| ZTL Fano - Sottozona F | w1429395170 | no | 3 | 0 | 0 | 3 | 0% | 43.8419,13.0208 |
| ZTL Fano - Sottozona A | w1429266660 | no | 3 | 0 | 2 | 1 | 0% | 43.8428,13.0141 |
| ZTL Centro Storico | r19411778 | no | 3 | 0 | 1 | 2 | 0% | 45.3535,10.7345 |
| ZTL Bologna - ZTLS Moline-Capo di Lucca | w1436760535 | sì | 3 | 0 | 3 | 0 | 0% | 44.4992,11.3472 |
| Pitigliano ZTL zona C | w1117478763 | no | 3 | 0 | 1 | 2 | 0% | 42.6348,11.6695 |
| Centro storico | w584700339 | no | 3 | 0 | 0 | 3 | 0% | 44.4057,8.9310 |
| (senza nome) | w1569164791 | no | 3 | 0 | 0 | 3 | 0% | 46.0607,11.2399 |
| (senza nome) | w1421105625 | no | 3 | 0 | 3 | 0 | 0% | 44.1091,9.8188 |
| (senza nome) | w1277851748 | no | 3 | 0 | 3 | 0 | 0% | 45.1346,10.0283 |
| (senza nome) | w1277850469 | no | 3 | 0 | 3 | 0 | 0% | 45.1370,10.0280 |
| (senza nome) | w1277849888 | no | 3 | 0 | 3 | 0 | 0% | 45.1381,10.0251 |
| Zona M barrata | w1453455064 | sì | 2 | 2 | 0 | 0 | 100% | 43.5461,10.3132 |
| ZTL Via Biaggini 2ª Traversa | w1524892943 | sì | 2 | 0 | 0 | 2 | 0% | 44.0821,9.9074 |
| ZTL Stazione | r19457326 | no | 2 | 0 | 0 | 2 | 0% | 44.8094,10.3280 |
| ZTL Settore 2 | r20161180 | sì | 2 | 0 | 0 | 2 | 0% | 44.7698,10.7805 |
| ZTL Regalbuto | w1319901077 | no | 2 | 0 | 0 | 2 | 0% | 37.6511,14.6407 |
| ZTL Mestre Centro | w1466804850 | no | 2 | 0 | 2 | 0 | 0% | 45.4919,12.2404 |
| ZTL Livigno | w1569170554 | no | 2 | 0 | 0 | 2 | 0% | 46.5392,10.1365 |
| Centro storico | w584700338 | no | 2 | 0 | 0 | 2 | 0% | 44.4097,8.9311 |
| Boccadasse | w584692916 | no | 2 | 0 | 0 | 2 | 0% | 44.3905,8.9747 |
| (senza nome) | w1535641022 | sì | 2 | 0 | 2 | 0 | 0% | 45.5340,10.2267 |
| (senza nome) | w1535641011 | sì | 2 | 0 | 0 | 2 | 0% | 45.5401,10.2143 |
| (senza nome) | w1277851054 | no | 2 | 0 | 2 | 0 | 0% | 45.1360,10.0311 |
| Zona Traffico Limitato Centro Pescara | w895835436 | no | 1 | 1 | 0 | 0 | 100% | 42.4708,14.2083 |
| Zona K barrata | w1453454611 | sì | 1 | 1 | 0 | 0 | 100% | 43.5441,10.3120 |
| ZTL Zona A | r19160453 | no | 1 | 0 | 0 | 1 | 0% | 43.8807,11.0978 |
| ZTL Via Venti Settembre Lerici | w1524892944 | sì | 1 | 0 | 0 | 1 | 0% | 44.0853,9.9013 |
| ZTL Via Matteotti Lerici | w1524892941 | sì | 1 | 1 | 0 | 0 | 100% | 44.0759,9.9163 |
| ZTL Stampace Alto | w1082383734 | no | 1 | 1 | 0 | 0 | 100% | 39.2195,9.1126 |
| ZTL Nervi | w584692911 | no | 1 | 0 | 1 | 0 | 0% | 44.3835,9.0320 |
| ZTL Marsala | r14432202 | no | 1 | 0 | 0 | 1 | 0% | 37.7998,12.4342 |
| ZTL Marechiaro | r19164563 | no | 1 | 0 | 0 | 1 | 0% | 40.7979,14.1906 |
| ZTL Licciana Nardi | w1525131830 | no | 1 | 0 | 1 | 0 | 0% | 44.2649,10.0381 |
| ZTL Fano - Zona E | w1429395166 | no | 1 | 0 | 1 | 0 | 0% | 43.8444,13.0195 |
| ZTL Fano - Sottozona Porto | w1434334993 | no | 1 | 0 | 0 | 1 | 0% | 43.8490,13.0154 |
| ZTL Fano - Sottozona E | w1429395168 | no | 1 | 0 | 0 | 1 | 0% | 43.8430,13.0218 |
| ZTL Centro Storico | r19525326 | sì | 1 | 0 | 0 | 1 | 0% | 43.6569,11.1856 |
| Rivarolo | w584696527 | no | 1 | 0 | 0 | 1 | 0% | 44.4335,8.8927 |
| Pitigliano ZTL zona B | w1117478762 | no | 1 | 0 | 0 | 1 | 0% | 42.6347,11.6684 |
| Bolzaneto | w584696529 | no | 1 | 0 | 0 | 1 | 0% | 44.4580,8.9017 |
| Bolzaneto | w584696528 | no | 1 | 0 | 1 | 0 | 0% | 44.4571,8.9008 |
| (senza nome) | w1537271954 | no | 1 | 0 | 0 | 1 | 0% | 40.2996,17.5648 |
| (senza nome) | w1535641015 | no | 1 | 0 | 0 | 1 | 0% | 45.5379,10.2180 |
| (senza nome) | w1535641009 | sì | 1 | 0 | 0 | 1 | 0% | 45.5406,10.2122 |
| (senza nome) | w1277851053 | no | 1 | 0 | 1 | 0 | 0% | 45.1370,10.0302 |
| (senza nome) | w1277851052 | no | 1 | 0 | 1 | 0 | 0% | 45.1358,10.0293 |
| (senza nome) | w1277851051 | no | 1 | 0 | 1 | 0 | 0% | 45.1364,10.0282 |
| (senza nome) | w1277846514 | no | 1 | 0 | 1 | 0 | 0% | 45.1331,10.0193 |
| ZTL:Navigli | w1467465663 | no | 0 | 0 | 0 | 0 | 0% | 45.4521,9.1722 |
| ZTL Zona B | r14400927 | no | 0 | 0 | 0 | 0 | 0% | 40.9235,9.5019 |
| ZTL Sarzana | w1571405739 | sì | 0 | 0 | 0 | 0 | 0% | 44.1125,9.9613 |
| ZTL Peschiera del Garda | w1524743660 | sì | 0 | 0 | 0 | 0 | 0% | 45.4384,10.6937 |
| ZTL Fano - Sottozona Porto | w1434334992 | no | 0 | 0 | 0 | 0 | 0% | 43.8497,13.0152 |
| ZTL Fano - Sottozona Porto | w1434334991 | no | 0 | 0 | 0 | 0 | 0% | 43.8505,13.0156 |
| ZTL Fano - Sottozona Lido | w1434334989 | no | 0 | 0 | 0 | 0 | 0% | 43.8519,13.0099 |
| ZTL Fano - Sottozona F | w1429395169 | no | 0 | 0 | 0 | 0 | 0% | 43.8409,13.0201 |
| ZTL Centro Storico | r19457730 | sì | 0 | 0 | 0 | 0 | 0% | 45.6505,9.2052 |
| ZTL Centro Storico | r19411642 | no | 0 | 0 | 0 | 0 | 0% | 43.5530,10.9125 |
| ZTL Centro Storico | r14421298 | no | 0 | 0 | 0 | 0 | 0% | 37.5040,15.0896 |
| ZTL Castelsardo | w1082794261 | no | 0 | 0 | 0 | 0 | 0% | 40.9156,8.7135 |
| ZTL Abano Terme | r21721800 | no | 0 | 0 | 0 | 0 | 0% | 45.3529,11.7808 |
| Verkehrsbeschränkte Zone Niederdorf - Zona Traffico Limitato Villabassa | w1428568114 | no | 0 | 0 | 0 | 0 | 0% | 46.7379,12.1692 |
| Rivarolo | w584696526 | no | 0 | 0 | 0 | 0 | 0% | 44.4311,8.8925 |
| Rivarolo | w584696525 | no | 0 | 0 | 0 | 0 | 0% | 44.4324,8.8926 |
| Molo | w584700340 | no | 0 | 0 | 0 | 0 | 0% | 44.4070,8.9260 |
| Centro storico | w584700337 | no | 0 | 0 | 0 | 0 | 0% | 44.4110,8.9332 |
| Centro storico | w584700336 | no | 0 | 0 | 0 | 0 | 0% | 44.4121,8.9304 |
| Centro storico | w584700335 | no | 0 | 0 | 0 | 0 | 0% | 44.4127,8.9294 |
| Area Pedonale Piazza Vincenzo Bellini | r20064601 | no | 0 | 0 | 0 | 0 | 0% | 37.5044,15.0907 |
| (senza nome) | w1535641023 | no | 0 | 0 | 0 | 0 | 0% | 45.5348,10.2255 |
| (senza nome) | w1535641021 | sì | 0 | 0 | 0 | 0 | 0% | 45.5341,10.2240 |
| (senza nome) | w1535641018 | no | 0 | 0 | 0 | 0 | 0% | 45.5376,10.2225 |
| (senza nome) | w1535641013 | no | 0 | 0 | 0 | 0 | 0% | 45.5408,10.2170 |
| (senza nome) | w1492016353 | no | 0 | 0 | 0 | 0 | 0% | 44.1312,10.2447 |
| (senza nome) | w1277851747 | no | 0 | 0 | 0 | 0 | 0% | 45.1347,10.0314 |
| (senza nome) | w1277845458 | no | 0 | 0 | 0 | 0 | 0% | 45.1360,10.0151 |
| (senza nome) | w1095950133 | no | 0 | 0 | 0 | 0 | 0% | 40.3218,9.3360 |
| (senza nome) | w1095950132 | sì | 0 | 0 | 0 | 0 | 0% | 40.3213,9.3346 |
| (senza nome) | w1095950131 | sì | 0 | 0 | 0 | 0 | 0% | 40.3211,9.3332 |
| (senza nome) | w1095950130 | sì | 0 | 0 | 0 | 0 | 0% | 40.3211,9.3323 |
| (senza nome) | w1095950129 | sì | 0 | 0 | 0 | 0 | 0% | 40.3210,9.3313 |

## Tag delle aree ZTL

- r19456915 ZTL Sirmione: alt_name=ZTL Sirmione; alt_name:en=Limited Traffic Zone Sirmione; alt_name:it=Zona Traffico Limitato Sirmione; check_date=2025-08-13; name=ZTL Sirmione; operator=Polizia Locale di Sirmione; source=Comune di Sirmione; source:url=https://www.comune.sirmione.bs.it/it/documenti_pubblici/regolamentazione-della-ztl#ufficio-responsabile-del-documento; vehicle=permit
- r1529739 ZTL C "Ercole I D'Este": name=ZTL C "Ercole I D'Este"
- r1529740 ZTL A "Garibaldi": name=ZTL A "Garibaldi"
- r1529743 ZTL B "Medioevale": name=ZTL B "Medioevale"
- r4198059 Zona a Traffico Limitato: name=Zona a Traffico Limitato
- r14436012 ZTL Centrale: alt_name=ZTL Palermo - Centrale; alt_name:en=Limited Traffic Zone Palermo - Central; alt_name:it=Zona Traffico Limitato Palermo - Centrale; contact:email=ztlcentrale@amat.pa.it; name=ZTL Centrale; vehicle=yes; vehicle:conditional=permit @ (Mo-Fr 08:00-20:00; Fr-Sa 23:00-24:00; Sa 00:00-06:00; Su 00:00-06:00); website=https://ztl.comune.palermo.it/
- r17075438 Zona a Traffico Limitato: name=Zona a Traffico Limitato; short_name=ZTL; start_date=2011
- w584692911 ZTL Nervi: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=ZTL Nervi; psv=yes; taxi=yes
- w584692916 Boccadasse: description=Zona a Traffico Limitato; motor_vehicle=private; name=Boccadasse; psv=yes; taxi=yes
- w584692922 Borgo marinaro Vernazzola: description=Zona a Traffico Limitato; motor_vehicle=private; name=Borgo marinaro Vernazzola; psv=yes; taxi=yes
- w584696525 Rivarolo: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Rivarolo; psv=yes; taxi=yes
- w584696526 Rivarolo: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Rivarolo; psv=yes; taxi=yes
- w584696527 Rivarolo: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Rivarolo; psv=yes; taxi=yes
- w584696528 Bolzaneto: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Bolzaneto; psv=yes; taxi=yes
- w584696529 Bolzaneto: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Bolzaneto; psv=yes; taxi=yes
- w584700335 Centro storico: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Centro storico; psv=yes; sector=3.0; taxi=yes
- w584700336 Centro storico: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Centro storico; psv=yes; sector=4; taxi=yes
- w584700337 Centro storico: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Centro storico; psv=yes; sector=5; taxi=yes
- w584700338 Centro storico: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Centro storico; psv=yes; sector=1; taxi=yes
- w584700339 Centro storico: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Centro storico; psv=yes; sector=2; taxi=yes
- w584700340 Molo: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Molo; psv=yes; sector=0; taxi=yes
- w584700341 Castelletto: bicycle=yes; description=Zona a Traffico Limitato; motor_vehicle=private; name=Castelletto; psv=yes; taxi=yes
- r19152960 ZTL Centrale: alt_name=ZTL Torino - Centrale; alt_name:en=Limited Traffic Zone Turin - Central; alt_name:it=Zona Traffico Limitato Torino - Centrale; disabled=yes; emergency=yes; motor_vehicle=permit; motor_vehicle:conditional=yes @ (Mo-Fr 00:00-07:30,10:30-24:00; Sa-Su,PH 00:00-24:00); motorcycle=yes; name=ZTL Centrale; psv=yes; website=https://www.comune.torino.it/trasporti/ztl/
- r2573007 ZTL Notturna Testaccio: area=yes; car_sharing=yes; emergency=yes; motorcar:conditional=private @ (Fr 23:00-24:00; Sa 00:00-03:00,23:00-24:00; Su 00:00-03:00); name=ZTL Notturna Testaccio; psv=yes; taxi=yes
- w895835436 Zona Traffico Limitato Centro Pescara: description:it=Visibile tramite display quando attivo; enforcement=device; name=Zona Traffico Limitato Centro Pescara; website=https://mobilita.comune.pescara.it/aree-pedonali-e-ztl/
- w1013198769 Zona a Traffico Limitato di Polpet: area=yes; hour_off=18:00; hour_on=17:00; name=Zona a Traffico Limitato di Polpet
- r14400464 ZTL Zona A: name=ZTL Zona A
- r14400465 ZTL Zona C: name=ZTL Zona C
- r14400927 ZTL Zona B: name=ZTL Zona B
- w1082381674 ZTL Stampace Basso: name=ZTL Stampace Basso
- w1082383734 ZTL Stampace Alto: name=ZTL Stampace Alto
- w1082415584 ZTL Villanova: name=ZTL Villanova
- r14402156 ZTL Marina: name=ZTL Marina
- r14404159 ZTL Poetto: name=ZTL Poetto
- r14407819 ZTL 2 Centro: name=ZTL 2 Centro
- r14407820 ZTL 1 Esterna: name=ZTL 1 Esterna
- w1082794261 ZTL Castelsardo: name=ZTL Castelsardo
- r14411935 ZTL Sassari: name=ZTL Sassari
- r14421298 ZTL Centro Storico: name=ZTL Centro Storico
- r14432202 ZTL Marsala: name=ZTL Marsala
- r14435103 ZTL Punta Secca: name=ZTL Punta Secca
- r14425414 ZTL Siracusa: motor_vehicle:conditional=permit @ (Mo-Sa 00:00-02:00, 11:00-15:30, 17:00-24:00; Su, PH 00:00-02:00,10:00-24:00); name=ZTL Siracusa
- r19695618 ZTL Bologna - Zona Università: alt_name:en=Limited Traffic Zone Bologna - U Zone; alt_name:it=Zona Traffico Limitato Bologna - Zona U; author=Comune di Bologna; bicycle=yes; check_date=2025-12-08; emergency=yes; goods=permit; motor_vehicle=permit; name=ZTL Bologna - Zona Università; operator=Comune di Bologna; psv=yes; short_name=Zona U; source=Comune di Bologna; website=https://www.comune.bologna.it/informazioni/zona-universita
- w1090956343 ZTL Bologna - Zona T: alt_name:en=Limited Traffic Zone Bologna - T Zone; alt_name:it=Zona Traffico Limitato Bologna - Zona T; author=Comune di Bologna; bicycle=yes; check_date=2025-12-08; emergency=yes; foot=no; foot:conditional=yes @ (Sa 08:00-24:00; Su 00:00-22:00; PH 08:00-22:00); goods=permit; moped=yes; moped:conditional=no @ (Sa 08:00-24:00; Su 00:00-22:00; PH 08:00-22:00); motor_vehicle=permit; motor_vehicle:conditional=no @ (Sa 08:00-24:00; Su 00:00-22:00; PH 08:00-22:00); motorcycle=yes; motorcycle:conditional=no @ (Sa 08:00-24:00; Su 00:00-22:00; PH 08:00-22:00); name=ZTL Bologna - Zona T; operator=Comune di Bologna; psv=yes; psv:conditional=no @ (Sa 08:00-24:00; Su 00:00-22:00; PH 08:00-22:00); short_name=Zona T; source=Comune di Bologna; website=https://www.comune.bologna.it/informazioni/zona-t-t-days
- w1095950129 : disabled=yes; emergency=yes; goods=yes; vehicle=permit; vehicle:conditional=yes @ (Mo-Fr 05:00-18:30; PH,Sa,Su 05:00-09:30)
- w1095950130 : disabled=yes; emergency=yes; goods=yes; vehicle=permit; vehicle:conditional=yes @ (Mo-Fr 05:00-18:30; PH,Sa,Su 05:00-09:30)
- w1095950131 : disabled=yes; emergency=yes; goods=yes; vehicle=permit; vehicle:conditional=yes @ (Mo-Fr 05:00-18:30; PH,Sa,Su 05:00-09:30)
- w1095950132 : disabled=yes; emergency=yes; goods=yes; vehicle=permit; vehicle:conditional=yes @ (Mo-Fr 05:00-18:30; PH,Sa,Su 05:00-09:30)
- w1095950133 : disabled=yes; emergency=yes; goods=yes; vehicle=permit
- w1117478761 Pitigliano ZTL zona A: area=yes; bicycle=dismount; description=Pitigliano Area A, ZTL, Zona a Traffico Limitato, Zona a Pedaggio; disabled=yes; emergency=yes; goods=no; goods:conditional=delivery @ (timetable); name=Pitigliano ZTL zona A; vehicle=permissive
- w1117478762 Pitigliano ZTL zona B: area=yes; bicycle=dismount; description=Pitigliano Area B, ZTL, Zona a Traffico Limitato, Zona a Pedaggio; disabled=yes; emergency=yes; goods=no; goods:conditional=delivery @ (timetable); name=Pitigliano ZTL zona B; vehicle=permit
- w1117478763 Pitigliano ZTL zona C: area=yes; bicycle=dismount; description=Pitigliano Area C, ZTL, Zona a Traffico Limitato, Zona a Pedaggio; disabled=yes; emergency=yes; goods=no; goods:conditional=delivery @ (timetable); name=Pitigliano ZTL zona C; vehicle=permit
- w1181836696 ZTL Bologna - ZTLS Pratello-San Francesco: alt_name:en=Special Limited Traffic Zone Bologna - Pratello-San Francesco; alt_name:it=Zona Traffico Limitato Speciale Bologna - Pratello-San Francesco; author=Comune di Bologna; bicycle=yes; check_date=2025-12-08; emergency=yes; goods=permit; motor_vehicle=permit; name=ZTL Bologna - ZTLS Pratello-San Francesco; operator=Comune di Bologna; psv=yes; short_name=ZTLS Pratello-San Francesco; source=Comune di Bologna; website=https://www.comune.bologna.it/informazioni/zona-traffico-limitato-speciale-ztls-san-francesco-pratello
- r14402165 ZTL Castello: name=ZTL Castello
- r19164262 ZTL Centro Storico: alt_name=ZLT Crema - Centro Storico; alt_name:en=Limited Traffic Zone Crema - Historic Centre; alt_name:it=Zona Traffico Limitato Crema - Centro Storico; check_date=2025-05-23; emergency=yes; name=ZTL Centro Storico; source=Comune di Crema; start_date=2019-12-01; vehicle=permit; website=https://www.comune.crema.cr.it/permessi-ztl-invalidi/ztl-crema-tutto-quel-che-ce-sapere-perimetro-regolamento-autorizzazioni
- w1276457113 : url=https://www.comune.pavia.it/schede-informative/ztl-pavia
- w1276504537 : 
- w1277845458 : 
- w1277846134 : 
- w1277846514 : 
- w1277848686 : 
- w1277849636 : 
- w1277849728 : 
- w1277849888 : 
- w1277850469 : 
- w1277851051 : 
- w1277851052 : 
- w1277851053 : 
- w1277851054 : 
- w1277851747 : 
- w1277851748 : 
- w1277851749 : 
- w1287599734 ZTL Monza: name=ZTL Monza
- w1319901077 ZTL Regalbuto: emergency=yes; fixme=Add time tags; motor_vehicle=permit; name=ZTL Regalbuto; seasonal=yes
- w1346971350 Zona a Traffico Limitato di Verona: goods:conditional=permit @ (06:00-10:30); motorcar=permit; motorcycle=yes; name=Zona a Traffico Limitato di Verona; name:it=Zona a Traffico Limitato di Verona; operator=Comune di Verona; short_name=ZTL Verona; source=Comune di Verona; traffic_restriction=limited_traffic_zone; website=https://www.comune.verona.it/Novita/Notizie/La-Zona-a-Traffico-Limitato-di-Verona
- w1346972386 Zona a Traffico Limitato di Verona: goods:conditional=permit @ (06:00-10:30); motorcar=permit; motorcycle=yes; name=Zona a Traffico Limitato di Verona; name:it=Zona a Traffico Limitato di Verona; operator=Comune di Verona; short_name=ZTL Verona; source=Comune di Verona; traffic_restriction=limited_traffic_zone; website=https://www.comune.verona.it/Novita/Notizie/La-Zona-a-Traffico-Limitato-di-Verona
- w1346972708 Zona a Traffico Limitato di Verona: goods:conditional=permit @ (06:00-10:30); motorcar=permit; motorcycle=yes; name=Zona a Traffico Limitato di Verona; name:it=Zona a Traffico Limitato di Verona; operator=Comune di Verona; short_name=ZTL Verona; source=Comune di Verona; traffic_restriction=limited_traffic_zone; website=https://www.comune.verona.it/Novita/Notizie/La-Zona-a-Traffico-Limitato-di-Verona
- w1346974186 : 
- w1346974425 : 
- w1347349197 : 
- w1347354301 : 
- w1347356175 : 
- r19411778 ZTL Centro Storico: alt_name=ZTL Valeggio sul Mincio - Centro Storico; alt_name:en=Limited Traffic Zone Valeggio sul Mincio - Centro Storico; alt_name:it=Zona Traffico Limitato Valeggio sul Mincio - Centro Storico; author=Comune di Firenze - Direzione Infrastrutture di Viabilità e Mobilità; bicycle=yes; check_date=2025-07-31; disabled=yes; emergency=yes; name=ZTL Centro Storico; source=Comune di Valeggio sul Mincio; vehicle=yes; vehicle:conditional=permit
- r18951381 ZTL Settore A: alt_name=ZTL Firenze - Settore A; alt_name:en=Limited Traffic Zone Florence - Sector A; alt_name:it=Zona Traffico Limitato Firenze - Settore A; author=Comune di Firenze - Direzione Infrastrutture di Viabilità e Mobilità; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Settore A; source=Comune di Firenze; source:date=2011-10-17; source:url=https://dati.toscana.it/dataset/9257a75e-3af3-4845-b37d-1540be29115a; vehicle=yes; vehicle:conditional=permit @ (Mo-Fr 07:30-20:00; Sa 07:00-16:00; Su,PH)
- r18951382 ZTL Settore O: alt_name=ZTL Firenze - Settore O; alt_name:en=Limited Traffic Zone Florence - Sector O; alt_name:it=Zona Traffico Limitato Firenze - Settore O; author=Comune di Firenze - Direzione Infrastrutture di Viabilità e Mobilità; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Settore O; source=Comune di Firenze; source:date=2011-10-17; source:url=https://dati.toscana.it/dataset/9257a75e-3af3-4845-b37d-1540be29115a; vehicle=yes; vehicle:conditional=permit @ (Mo-Fr 07:30-20:00; Sa 07:00-16:00; Su,PH)
- r18951380 ZTL Settore B: alt_name=ZTL Firenze - Settore B; alt_name:en=Limited Traffic Zone Florence - Sector B; alt_name:it=Zona Traffico Limitato Firenze - Settore B; author=Comune di Firenze - Direzione Infrastrutture di Viabilità e Mobilità; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Settore B; source=Comune di Firenze; source:date=2011-10-17; source:url=https://dati.toscana.it/dataset/9257a75e-3af3-4845-b37d-1540be29115a; vehicle=yes; vehicle:conditional=permit @ (Mo-Fr 07:30-20:00; Sa 07:00-16:00; Su,PH)
- r18957554 ZTL Centro Storico: alt_name=ZTL Pistoia; alt_name:en=Limited Traffic Zone Pistoia; alt_name:it=Zona Traffico Limitato Pistoia; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Centro Storico; source=Comune di Pistoia; taxi=yes; vehicle=permit
- r19186663 ZTL Centro Storico: alt_name=ZTL Trento; alt_name:en=Limited Traffic Zone Trento; alt_name:it=Zona Traffico Limitato Trento; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Centro Storico; source=Comune di Trento; source:website=http://www.comune.trento.it/Aree-tematiche/Cartografia/Download/Zona-a-traffico-limitato; taxi=yes; vehicle=permit
- r21044253 ZTL della Città Vecchia: disabled=yes; emergency=yes; goods=no; goods:conditional=destination @ (09:00-11:00,16:00-18:00); motor_vehicle=permit; name=ZTL della Città Vecchia; website=https://www.amtab.it/it/zona-a-traffico-limitato
- r19160409 ZTL Centro: alt_name=ZTL Montecatini Terme; alt_name:en=Limited Traffic Zone Montecatini; alt_name:it=Zona Traffico Limitato Montecatini; name=ZTL Centro; note=tracciata sulla base di quanto contenuto nell'ordinanza comunale n. 419 del 12/12/2019; website=https://www.comune.montecatini-terme.pt.it/it/topics/ztl
- r19160454 ZTL Zona B: alt_name=ZTL Prato - Zona B; alt_name:en=Limited Traffic Zone Prato - Zone B; alt_name:it=Zona Traffico Limitato Prato - Zona B; check_date=2025-05-22; name=ZTL Zona B; source=Comune di Prato; source:url=https://mappe.comune.prato.it/mappebinj/; vehicle=permit; vehicle:conditional=yes @ (00:00-07:30, 18:30-24:00); website=https://www.comune.prato.it/it/muoversi/ztl-ztc/ztl-b/pagina361.html
- r19160453 ZTL Zona A: alt_name=ZTL Prato - Zona A; alt_name:en=Limited Traffic Zone Prato - Zone A; alt_name:it=Zona Traffico Limitato Prato - Zona A; charge=€8.00/day;€3.00/2h; check_date=2025-05-22; emergency=yes; fee=yes; maxspeed=10; name=ZTL Zona A; note=0-24h; source=Comune di Prato; source:url=https://mappe.comune.prato.it/mappebinj/; vehicle=permit; website=https://www.comune.prato.it/it/muoversi/ztl-ztc/ztl-a/pagina358.html
- r19164565 ZTL Tarsia - Pignasecca - Dante: name=ZTL Tarsia - Pignasecca - Dante
- r19164566 ZTL Centro Antico: name=ZTL Centro Antico
- r19164567 ZTL Morelli - Filangieri - Mille: name=ZTL Morelli - Filangieri - Mille
- r19164563 ZTL Marechiaro: name=ZTL Marechiaro
- r2691714 ZTL Notturna Trastevere: area=yes; car_sharing=yes; emergency=yes; motorcar:conditional=private @ [Nov-Apr (Fr-Sa 21:30-03:00); May-Jul (We-Sa 21:30-03:00); Aug off; Sep-Oct (Fr-Sa 21:30-03:00)]; name=ZTL Notturna Trastevere; psv=yes; taxi=yes
- r2572441 ZTL Diurna Trastevere: car_sharing=yes; emergency=yes; motorcar:conditional=private @ (Mo-Sa 06:30-10:00; PH off); name=ZTL Diurna Trastevere; psv=yes; taxi=yes
- w1418879058 : bicycle=dismount; disabled=yes; dog=permit; emergency=yes; foot=yes; goods=no; goods:conditional=delivery @ (07:30-09:30, 14:00-16:00); horse=permit; mofa=yes; moped=yes; motor_vehicle=permit; motorcycle=yes; small_electric_vehicle=yes; wheelchair=yes
- w1418888669 ZTL Lancianovecchia: alt_name=ZTL Lanciano - Lancianovecchia; alt_name:en=Limited Traffic Zone Lanciano - Lancianovecchia; alt_name:it=Zona Traffico Limitato Lanciano - Lancianovecchia; check_date=2025-07-31; name=ZTL Lancianovecchia; source=Comune di Lanciano; source:url=https://www.comune.lanciano.ch.it/Novita/Avvisi/Orari-delle-ZTL-nei-quartieri-Borgo-e-Lancianovecchia; vehicle=yes; vehicle:conditional=yes @ (Mo-Sa 09:01-20:59)
- w1418888670 ZTL Borgo: alt_name=ZTL Lanciano - Borgo; alt_name:en=Limited Traffic Zone Lanciano - Borgo; alt_name:it=Zona Traffico Limitato Lanciano - Borgo; check_date=2025-07-31; name=ZTL Borgo; source=Comune di Lanciano; source:url=https://www.comune.lanciano.ch.it/Novita/Avvisi/Orari-delle-ZTL-nei-quartieri-Borgo-e-Lancianovecchia; vehicle=yes; vehicle:conditional=yes @ (Mo-Sa 07:01-20:59)
- r19411642 ZTL Centro Storico: alt_name=ZTL Montaione - Centro Storico; alt_name:en=Limited Traffic Zone Montaione - Historic Centre; alt_name:it=Zona Traffico Limitato Montaione - Centro Storico; bicycle=yes; check_date=2025-07-31; disabled=yes; emergency=yes; name=ZTL Centro Storico; source=Comune di Montaione; vehicle=yes; vehicle:conditional=permit
- r19411716 ZTL Centro Storico: alt_name=ZTL Rovato - Centro Storico; alt_name:en=Limited Traffic Zone Rovato - Historic Centre; alt_name:it=Zona Traffico Limitato Rovato - Centro Storico; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Centro Storico; operator=Polizia Locale di Rovato; source=Comune di Rovato; source:url=https://www.comune.rovato.bs.it/novita/avvisi/avvio-ztl-centro-storico-di-rovato/; vehicle=yes; vehicle:conditional=yes @ (Mo-Sa 05:00-20:00)
- r19411822 ZTL Centro Storico: alt_name=ZTL Soave - Centro Storico; alt_name:en=Limited Traffic Zone Soave - Historic Centre; alt_name:it=Zona Traffico Limitato Soave - Centro Storico; bicycle=yes; check_date=2025-07-31; disabled=yes; emergency=yes; name=ZTL Centro Storico; source=Comune di Soave; source:url=https://sac4.halleysac.it/c023081/zf/index.php/servizi-aggiuntivi/index/index/idtesto/109; vehicle=yes; vehicle:conditional=permit
- r2573034 ZTL Notturna Centro Storico: car_sharing=yes; emergency=yes; motorcar:conditional=private @ (Fr 23:00-24:00; Sa 00:00-03:00,23:00-24:00; Su 00:00-03:00); name=ZTL Notturna Centro Storico; psv=yes; taxi=yes
- r19430980 : 
- w1420376662 : 
- w1421105625 : 
- r19456993 ZTL Area A: alt_name=ZTL San Giovanni Valdarno - Area A; alt_name:en=Limited Traffic Zone San Giovanni Valdarno - Area A; alt_name:it=Zona Traffico Limitato San Giovanni Valdarno - Area A; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Area A; operator=Polizia Municipale di San Giovanni Valdarno; source=Comune di San Giovanni Valdarno; source:image=https://mycity.s3.sbg.io.cloud.ovh.net/4260930/ztl.jpg; source:url=https://www.comune.san-giovanni-valdarno.ar.it/documenti/2562266/mappa-ztl#description; vehicle=permit; vehicle:conditional=yes @ (Lu-Fr 06:00-09:00)
- r19456994 ZTL Area B: alt_name=ZTL San Giovanni Valdarno - Area B; alt_name:en=Limited Traffic Zone San Giovanni Valdarno - Area B; alt_name:it=Zona Traffico Limitato San Giovanni Valdarno - Area B; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Area B; operator=Polizia Municipale di San Giovanni Valdarno; source=Comune di San Giovanni Valdarno; source:image=https://mycity.s3.sbg.io.cloud.ovh.net/4260930/ztl.jpg; source:url=https://www.comune.san-giovanni-valdarno.ar.it/documenti/2562266/mappa-ztl#description; vehicle=permit; vehicle:conditional=yes @ (Lu-Fr 06:00-09:00)
- r19457325 ZTL Zona 2: alt_name=ZTL Parma - Zona 2; alt_name:en=Limited Traffic Zone Parma - Zona 2; alt_name:it=Zona Traffico Limitato Parma - Zona 2; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Zona 2; operator=Polizia Locale di Parma; source=Comune di Parma; taxi=yes; vehicle=yes; vehicle:conditional=permit @ (07:30-19:30)
- r19457326 ZTL Stazione: alt_name=ZTL Parma - Stazione; alt_name:en=Limited Traffic Zone Parma - Stazione; alt_name:it=Zona Traffico Limitato Parma - Stazione; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Stazione; operator=Polizia Locale di Parma; source=Comune di Parma; vehicle=permit
- r19457327 ZTL Zona 3: alt_name=ZTL Parma - Zona 3; alt_name:en=Limited Traffic Zone Parma - Zona 3; alt_name:it=Zona Traffico Limitato Parma - Zona 3; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Zona 3; operator=Polizia Locale di Parma; source=Comune di Parma; taxi=yes; vehicle=yes; vehicle:conditional=permit @ (07:30-19:30)
- r19457676 ZTL Zona 1: alt_name=ZTL Parma - Zona 1; alt_name:en=Limited Traffic Zone Parma - Zona 1; alt_name:it=Zona Traffico Limitato Parma - Zona 1; bicycle=yes; check_date=2025-08-13; disabled=yes; emergency=yes; name=ZTL Zona 1; operator=Polizia Locale di Parma; source=Comune di Parma; taxi=yes; vehicle=yes; vehicle:conditional=permit @ (07:30-19:30)
- r19457730 ZTL Centro Storico: alt_name=ZTL Seregno - Centro Storico; alt_name:en=Limited Traffic Zone Seregno - Historic Centre; alt_name:it=Zona Traffico Limitato Seregno - Centro Storico; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Centro Storico; operator=Polizia Locale di Seregno; source=Comune di Seregno; source:url=https://www.seregno.tv/seregno-ztl-cosa-cambia-dal-26-luglio/; vehicle=permit; vehicle:conditional=yes @ (Mo-Sa 05:00-20:00)
- r19515726 Zona a Traffico Limitato: name=Zona a Traffico Limitato; short_name=ZTL; vehicle=permit
- r2459883 ZTL Tridente: alt_name=ZTL A1; bicycle=yes; disabled=yes; emergency=yes; motor_vehicle:conditional=private @ (Mo-Fr 06:30-19:00; Sa 10:00-19:00; PH off); motor_vehicle:electric=yes; name=ZTL Tridente; old_name=ZTL Tridentino; psv=yes; taxi=yes
- r19525024 ZTL Nord: alt_name=ZTL Cascina - Zona Nord; alt_name:en=Limited Traffic Zone Cascina - Zona Nord; alt_name:it=Zona Traffico Limitato Cascina - Zona Nord; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Nord; operator=Polizia Municipale di Cascina; source=Comune di Cascina; source:url=https://www.comune.cascina.pi.it/s3prod/uploads/ckeditor/attachments/1/8/9/1/5/ZTL_definitiva_varco_1_corso_m_e_varco_2_v_garibaldi1.pdf; vehicle=permit; vehicle:conditional=yes @ (Sa-Su 07:30-20:00; PH 07:30-20:00)
- r19525025 ZTL Sud: alt_name=ZTL Cascina - Zona Sud; alt_name:en=Limited Traffic Zone Cascina - Zona Sud; alt_name:it=Zona Traffico Limitato Cascina - Zona Sud; bicycle=yes; disabled=yes; emergency=yes; name=ZTL Sud; operator=Polizia Municipale di Cascina; source=Comune di Cascina; source:url=https://www.comune.cascina.pi.it/s3prod/uploads/ckeditor/attachments/1/8/9/1/6/ZTL__SUD.pdf; vehicle=permit
- r19525136 ZTL Viale Libertà: alt_name=ZTL Entratico - Viale Libertà; alt_name:en=Limited Traffic Zone Entratico - Viale Libertà; alt_name:it=Zona Traffico Limitato Entratico - Viale Libertà; bicycle=yes; check_date=2025-08-25; disabled=yes; emergency=yes; name=ZTL Viale Libertà; operator=Polizia Locale di Entratico; source=Comune di Entratico; taxi=yes; vehicle=yes; vehicle:conditional=permit @ (Mo-Fr 17:00-20:00)
- r19525326 ZTL Centro Storico: alt_name=ZTL San Casciano in Val di Pesa - Centro Storico; alt_name:en=Limited Traffic Zone San Casciano in Val di Pesa - Historic Centre; alt_name:it=Zona Traffico Limitato San Casciano in Val di Pesa - Centro Storico; bicycle=yes; check_date=2025-08-25; disabled=yes; emergency=yes; name=ZTL Centro Storico; operator=Polizia Municioale di San Casciano in Val di Pesa; source=Comune di San Casciano in Val di Pesa; source:url=https://www.comune.san-casciano-val-di-pesa.fi.it/servizi/mobilita-e-trasporti/accesso-e-sosta-zona-traffico-limitato-nel-centro-storico-del; taxi=yes; vehicle=permit; vehicle:conditional=yes @ (Mo-Su 06:00-09:30, 18:30-19:15)
- r19556806 ZTL Esterna: alt_name=ZTL Moncalieri - Esterna; alt_name:en=Limited Traffic Zone Moncalieri - Esterna; alt_name:it=Zona Traffico Limitato Moncalieri - Esterna; bicycle=yes; check_date=2025-09-02; disabled=yes; emergency=yes; name=ZTL Esterna; note=ZTL esterna attiva solamente in caso di grandi manifestazioni previa Ordinanza del Comando di Polizia Locale. I due varchi sono situati in Piazza Caduti / Via Matteotti e Via Alfieri / Via Palestro; operator=Polizia Locale di Moncalieri; source=Comune di Moncalieri; source:image=https://www.comune.moncalieri.to.it/sites/default/files/styles/wide/public/2025-03/Immagine%202025-03-18%20175456.png.webp?itok=euQypfmh; source:url=https://www.comune.moncalieri.to.it/schede-informative/ztl; vehicle=yes
- r19556807 ZTL Centrale: alt_name=ZTL Moncalieri - Centrale; alt_name:en=Limited Traffic Zone Moncalieri - Centrale; alt_name:it=Zona Traffico Limitato Moncalieri - Centrale; bicycle=yes; check_date=2025-09-02; disabled=yes; emergency=yes; name=ZTL Centrale; note=ZTL Centrale attiva tutti i giorni della settimana con orario 0:00 -  24:00. I due varchi sono situati in Piazza Vittorio Emanuele II / Vicolo Duch e Piazza Vittorio Emanuele II / Via Carlo Alberto.; operator=Polizia Locale di Moncalieri; source=Comune di Moncalieri; source:image=https://www.comune.moncalieri.to.it/sites/default/files/styles/wide/public/2025-03/Immagine%202025-03-18%20175456.png.webp?itok=euQypfmh; source:url=https://www.comune.moncalieri.to.it/schede-informative/ztl; vehicle=permit
- r19556808 ZTL Interna: alt_name=ZTL Moncalieri - Interna; alt_name:en=Limited Traffic Zone Moncalieri - Interna; alt_name:it=Zona Traffico Limitato Moncalieri - Limited Traffic Zone Moncalieri - Interna; bicycle=yes; check_date=2025-09-02; disabled=yes; emergency=yes; name=ZTL Interna; note=ZTL Interna attiva tutti i giorni con il seguente orario:  feriali 19.30-01.30, festivi 10:00-01.30. I tre varchi sono situati in Via San Martino / Vicolo Muratori, Via San Martino / Piazza Umberto I, Via Alfieri / Via Principessa Clotilde; operator=Polizia Locale di Moncalieri; source=Comune di Moncalieri; source:image=https://www.comune.moncalieri.to.it/sites/default/files/styles/wide/public/2025-03/Immagine%202025-03-18%20175456.png.webp?itok=euQypfmh; source:url=https://www.comune.moncalieri.to.it/schede-informative/ztl; vehicle=yes; vehicle:conditional=permit @ (Mo-Sa 19:30-01:30; Su 10:00-01:30; PH 10:00-01:30)
- w1426723112 Zona a Traffico Limitato di Moena: area=yes; name=Zona a Traffico Limitato di Moena
- w1428568114 Verkehrsbeschränkte Zone Niederdorf - Zona Traffico Limitato Villabassa: bicycle=yes; check_date=2025-09-10; disabled=yes; motor_vehicle=permit; name=Verkehrsbeschränkte Zone Niederdorf - Zona Traffico Limitato Villabassa; name:de=Verkehrsbeschränkte Zone Niederdorf; name:it=Zona Traffico Limitato Villabassa; short_name:it=ZTL Villabassa
- w1429266660 ZTL Fano - Sottozona A: alt_name=ZTL Fano - Sottozona A; alt_name:en=Limited Traffic Zone Fano - Subzone A; alt_name:it=Zona Traffico Limitato Fano - Sottozona A; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona A; source=Comune di Fano; vehicle=permit
- w1429395163 ZTL Fano - Sottozona B: alt_name=ZTL Fano - Sottozona B; alt_name:en=Limited Traffic Zone Fano - Subzone B; alt_name:it=Zona Traffico Limitato Fano - Sottozona B; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona B; source=Comune di Fano; vehicle=permit
- w1429395164 ZTL Fano - Sottozona C: alt_name=ZTL Fano - Sottozona C; alt_name:en=Limited Traffic Zone Fano - Subzone C; alt_name:it=Zona Traffico Limitato Fano - Sottozona C; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona C; source=Comune di Fano; vehicle=permit
- w1429395165 ZTL Fano - Zona C: alt_name=ZTL Fano - Zona C; alt_name:en=Limited Traffic Zone Fano - Zone C; alt_name:it=Zona Traffico Limitato Fano - Zona C; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Zona C; source=Comune di Fano; vehicle=permit
- w1429395166 ZTL Fano - Zona E: alt_name=ZTL Fano - Zona E; alt_name:en=Limited Traffic Zone Fano - Zone E; alt_name:it=Zona Traffico Limitato Fano - Zona E; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Zona E; source=Comune di Fano; vehicle=permit
- w1429395167 ZTL Fano - Sottozona D: alt_name=ZTL Fano - Sottozona D; alt_name:en=Limited Traffic Zone Fano - Subzone D; alt_name:it=Zona Traffico Limitato Fano - Sottozona D; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona D; source=Comune di Fano; vehicle=permit
- w1429395168 ZTL Fano - Sottozona E: alt_name=ZTL Fano - Sottozona E; alt_name:en=Limited Traffic Zone Fano - Subzone E; alt_name:it=Zona Traffico Limitato Fano - Sottozona E; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona E; source=Comune di Fano; vehicle=permit
- w1429395169 ZTL Fano - Sottozona F: alt_name=ZTL Fano - Sottozona F; alt_name:en=Limited Traffic Zone Fano - Subzone F; alt_name:it=Zona Traffico Limitato Fano - Sottozona F; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona F; source=Comune di Fano; vehicle=permit
- w1429395170 ZTL Fano - Sottozona F: alt_name=ZTL Fano - Sottozona F; alt_name:en=Limited Traffic Zone Fano - Subzone F; alt_name:it=Zona Traffico Limitato Fano - Sottozona F; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona F; source=Comune di Fano; vehicle=permit
- r19599998 : bicycle=dismount; check_date=2025-09-09; motorhome=no; vehicle=permit
- w1434334989 ZTL Fano - Sottozona Lido: alt_name=ZTL Fano - Sottozona Lido; alt_name:en=Limited Traffic Zone Fano - Subzone Lido; alt_name:it=Zona Traffico Limitato Fano - Sottozona Lido; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Lido; source=Comune di Fano; vehicle=permit
- w1434334990 ZTL Fano - Sottozona Lido: alt_name=ZTL Fano - Sottozona Lido; alt_name:en=Limited Traffic Zone Fano - Subzone Lido; alt_name:it=Zona Traffico Limitato Fano - Sottozona Lido; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Lido; source=Comune di Fano; vehicle=permit
- w1434334991 ZTL Fano - Sottozona Porto: alt_name=ZTL Fano - Sottozona Porto; alt_name:en=Limited Traffic Zone Fano - Subzone Porto; alt_name:it=Zona Traffico Limitato Fano - Sottozona Porto; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Porto; source=Comune di Fano; vehicle=permit
- w1434334992 ZTL Fano - Sottozona Porto: alt_name=ZTL Fano - Sottozona Porto; alt_name:en=Limited Traffic Zone Fano - Subzone Porto; alt_name:it=Zona Traffico Limitato Fano - Sottozona Porto; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Porto; source=Comune di Fano; vehicle=permit
- w1434334993 ZTL Fano - Sottozona Porto: alt_name=ZTL Fano - Sottozona Porto; alt_name:en=Limited Traffic Zone Fano - Subzone Porto; alt_name:it=Zona Traffico Limitato Fano - Sottozona Porto; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Porto; source=Comune di Fano; vehicle=permit
- w1434334994 ZTL Fano - Sottozona Lido Estiva: alt_name=ZTL Fano - Sottozona Lido Estiva; alt_name:en=Limited Traffic Zone Fano - Subzone Lido Estiva; alt_name:it=Zona Traffico Limitato Fano - Sottozona Lido Estiva; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Lido Estiva; source=Comune di Fano; vehicle=permit
- w1434334995 ZTL Fano - Sottozona Porto Estiva: alt_name=ZTL Fano - Sottozona Porto Estiva; alt_name:en=Limited Traffic Zone Fano - Subzone Porto Estiva; alt_name:it=Zona Traffico Limitato Fano - Sottozona Porto Estiva; bicycle=yes; fixme=Chiedere al Comune la mappa delle ztl ecc attuale, quella nel sito è vecchiotta; name=ZTL Fano - Sottozona Porto Estiva; source=Comune di Fano; vehicle=permit
- r19164209 ZTL Bologna - Centro Storico: alt_name:en=Limited Traffic Zone Bologna - Historic Center; alt_name:it=Zona Traffico Limitato Bologna - Centro Storico; author=Comune di Bologna; bicycle=yes; check_date=2025-12-08; emergency=yes; moped=yes; motor_vehicle=permit; motor_vehicle:conditional=yes @ 20:00-07:00; motorcycle=yes; name=ZTL Bologna - Centro Storico; operator=Comune di Bologna; psv=yes; short_name=ZTL Centro Storico; source=Comune di Bologna; website=https://www.comune.bologna.it/informazioni/zona-traffico-limitato-ztl
- w1436760535 ZTL Bologna - ZTLS Moline-Capo di Lucca: alt_name:en=Special Limited Traffic Zone Bologna - Moline-Capo di Lucca; alt_name:it=Zona Traffico Limitato Speciale Bologna - Moline-Capo di Lucca; author=Comune di Bologna; bicycle=yes; check_date=2025-12-08; emergency=yes; foot=yes; goods=no; goods:conditional=permit @ 06:00-10:30; motor_vehicle=permit; name=ZTL Bologna - ZTLS Moline-Capo di Lucca; operator=Comune di Bologna; psv=yes; short_name=ZTLS Moline-Capo di Lucca; source=Comune di Bologna; website=https://www.comune.bologna.it/informazioni/zona-a-traffico-limitato-speciale-ztls-moline-capo-di-lucca
- r19549370 ZTL B: alt_name=ZTL Lucca - Zona B; alt_name:en=Limited Traffic Zone Lucca - Zona B; alt_name:it=Zona Traffico Limitato Lucca - Zona B; bicycle=yes; disabled=yes; emergency=yes; name=ZTL B; note=La ZTL è tracciata secondo la revisione del Disciplinare ZTL del 16/04/2024 a cura dell'Ufficio Lavori Pubblici e Traffico del Comune di Lucca; operator=Polizia Municipale di Lucca; source=Comune di Lucca; source:url=https://www.comune.lucca.it/app/uploads/2025/02/Disciplinare2024.pdf; vehicle=permit
- r19549417 ZTL C: alt_name=ZTL Lucca - Zona C; alt_name:en=Limited Traffic Zone Lucca - Zona C; alt_name:it=Zona Traffico Limitato Lucca - Zona C; bicycle=yes; disabled=yes; emergency=yes; name=ZTL C; note=La ZTL è tracciata secondo la revisione del Disciplinare ZTL del 16/04/2024 a cura dell'Ufficio Lavori Pubblici e Traffico del Comune di Lucca; operator=Polizia Municipale di Lucca; source=Comune di Lucca; source:url=https://www.comune.lucca.it/app/uploads/2025/02/Disciplinare2024.pdf; vehicle=permit
- r19878714 Zona A H24: bicycle=yes; description=zona a traffico limitato A H24 del quartiere Venezia; disabled=yes; electric_car=yes; emergency=yes; name=Zona A H24; vehicle=private
- w1453425827 Zona A notturna: bicycle=yes; description=zona a traffico limitato A notturna del quartiere Venezia; disabled=yes; electric_car=yes; emergency=yes; name=Zona A notturna; vehicle=private; vehicle:conditional=yes @ (05:00-20:00)
- w1453431849 Zona B: bicycle=yes; description=zona a traffico limitato B; disabled=yes; electric_car=yes; emergency=yes; name=Zona B; vehicle=private
- r19879335 Zona C: bicycle=yes; description=zona a traffico limitato C; disabled=yes; electric_car=yes; emergency=yes; moped=yes; motorcycle=yes; name=Zona C; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 00:00-07:30; 20:00-24:00; Su,PH 00:00-24:00)
- r19879439 Zona D: bicycle=yes; description=zona a traffico limitato D H24; disabled=yes; electric_car=yes; emergency=yes; moped=yes; motorcycle=yes; name=Zona D; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 00:00-07:30,20:00-24:00; Su,PH 00:00-24:00)
- r19879720 Zona E: bicycle=yes; description=zona a traffico limitato E; disabled=yes; electric_car=yes; emergency=yes; name=Zona E; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 00:00-07:30; 20:00-24:00; Su,PH 00:00-24:00)
- w1453454611 Zona K barrata: bicycle=yes; description=zona a traffico limitato K barrata H24; disabled=yes; electric_car=yes; emergency=yes; moped=yes; motorcycle=yes; name=Zona K barrata; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 00:00-07:30,20:00-24:00; Su,PH 00:00-24:00)
- w1453455064 Zona M barrata: bicycle=yes; description=zona a traffico limitato M barrata; disabled=yes; electric_car=yes; emergency=yes; moped=yes; motorcycle=yes; name=Zona M barrata; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 00:00-07:30,20:00-24:00; Su,PH 00:00-24:00)
- r20064601 Area Pedonale Piazza Vincenzo Bellini: name=Area Pedonale Piazza Vincenzo Bellini; short_name=AP Piazza V. Bellini
- r14400850 ZTL Centro Storico: alt_name=ZTL Alghero - Centro Storico; alt_name:en=Limited Traffic Zone Alghero - Historic Centre; alt_name:it=Zona Traffico Limitato Alghero - Centro Storico; bicycle=yes; check_date=2025-08-26; disabled=yes; emergency=yes; landuse=residential; name=ZTL Centro Storico; source=Comune di Alghero; source:url=https://comune.alghero.ss.it/.galleries/doc-documenti/ZTL2019_Ordinanza-dirigenziale-n.-4-del-07.01.2019.pdf; taxi=yes; vehicle=yes; vehicle:conditional=permit @ (Mo-Su 00:00-08:00, 10:30-14:30, 16:00-24:00)
- w1466798549 ZTL Centro Mestre: access=no; name=ZTL Centro Mestre
- w1466804850 ZTL Mestre Centro: access=no; name=ZTL Mestre Centro
- w1467465662 ZTL:Navigli: description=La ZTL Navigli di Milano è, attiva dalle 20.00 alle ore 07.00 tutti i giorni della settimana. La ZTL Navigli di via Fumagalli è, attiva dalle 24.00 su 24.00 tutti i giorni della settimana. L'area disegnata riguarda sia le strade che le aree pedonali.; motor_vehicle=no; name=ZTL:Navigli; note=Il divieto al transito nella ZTL di Milano Navigli è valido per tutti i veicoli e pertanto ciclomotori e motoveicoli non possono accedere senza autorizzazione.; note:en=The “Navigli” LTZ (Limited Traffic Zone) in Milan is active every day from 8PM to 7AM. The “Navigli – Via Fumagalli” LTZ is active 24 hours a day, every day of the week. The mapped area includes both streets and pedestrian zones (see city of Milan website; source=https://servizicrm.comune.milano.it/centro-supporto/KA-01121/Elenco-corsie-riservate-ZTL-a-Milano; website=https://www.comune.milano.it/
- w1467465663 ZTL:Navigli: description=La ZTL Navigli di Milano è, attiva dalle 20.00 alle ore 07.00 tutti i giorni della settimana. La ZTL Navigli di via Fumagalli è, attiva dalle 24.00 su 24.00 tutti i giorni della settimana. L'area disegnata riguarda sia le strade che le aree pedonali.; motor_vehicle=no; name=ZTL:Navigli; note=Il divieto al transito nella ZTL di Milano Navigli è valido per tutti i veicoli e pertanto ciclomotori e motoveicoli non possono accedere senza autorizzazione.; note:en=The “Navigli” LTZ (Limited Traffic Zone) in Milan is active every day from 8PM to 7AM. The “Navigli – Via Fumagalli” LTZ is active 24 hours a day, every day of the week. The mapped area includes both streets and pedestrian zones (see city of Milan website; source=https://servizicrm.comune.milano.it/centro-supporto/KA-01121/Elenco-corsie-riservate-ZTL-a-Milano; website=https://www.comune.milano.it/
- r20102559 ZTL:Navigli: motor_vehicle=no; name=ZTL:Navigli; note:en=The “Navigli” LTZ (Limited Traffic Zone) in Milan is active every day from 8PM to 7AM. The “Navigli – Via Fumagalli” LTZ is active 24 hours a day, every day of the week. The mapped area includes both streets and pedestrian zones (see city of Milan website; source=https://servizicrm.comune.milano.it/centro-supporto/KA-01121/Elenco-corsie-riservate-ZTL-a-Milano; website=https://www.comune.milano.it/
- w1467465664 ZTL:Navigli: description=La ZTL Navigli di Milano è, attiva dalle 20.00 alle ore 07.00 tutti i giorni della settimana. La ZTL Navigli di via Fumagalli è, attiva dalle 24.00 su 24.00 tutti i giorni della settimana. L'area disegnata riguarda sia le strade che le aree pedonali.; motor_vehicle=no; name=ZTL:Navigli; note=Il divieto al transito nella ZTL di Milano Navigli è valido per tutti i veicoli e pertanto ciclomotori e motoveicoli non possono accedere senza autorizzazione.; note:en=The “Navigli” LTZ (Limited Traffic Zone) in Milan is active every day from 8PM to 7AM. The “Navigli – Via Fumagalli” LTZ is active 24 hours a day, every day of the week. The mapped area includes both streets and pedestrian zones (see city of Milan website; source=https://servizicrm.comune.milano.it/centro-supporto/KA-01121/Elenco-corsie-riservate-ZTL-a-Milano; website=https://www.comune.milano.it/
- w1470018862 : description=ZTL Faenza; motor_vehicle=permit; website=https://www.comune.faenza.ra.it/informazioni/muoversi-in-centro-storico
- r20161157 ZTL Settore 4: bicycle=yes; description=Zona Traffico Limitato - Settore 4 - Contrassegno Bianco; electric_vehicle=yes; emergency=yes; motor_vehicle=no; motor_vehicle:conditional=permit @ (24/7); name=ZTL Settore 4; operator=Comune di Correggio; short_name=Settore 4
- r20161180 ZTL Settore 2: description=Zona Traffico Limitato - Settore 2 - Contrassegno Rosso; electric_vehicle=yes; emergency=yes; motor_vehicle=no; motor_vehicle:conditional=permit @ (24/7); name=ZTL Settore 2; operator=Comune di Correggio; short_name=Settore 2
- r20161181 ZTL Settore 1: bicycle=yes; description=Zona Traffico Limitato - Settore 1 - Contrassegno Blu; electric_vehicle=yes; emergency=yes; motor_vehicle=no; motor_vehicle:conditional=permit @ (24/7); name=ZTL Settore 1; operator=Comune di Correggio; short_name=Settore 1
- r20161182 ZTL Settore 3: bicycle=yes; description=Zona Traffico Limitato - Settore 3 - Contrassegno Giallo; electric_vehicle=yes; emergency=yes; motor_vehicle=no; motor_vehicle:conditional=permit @ (24/7); name=ZTL Settore 3; operator=Comune di Correggio; short_name=Settore 3
- w1489087284 Zona Traffico Limitato: alt_name=ZTL; check_date=2026-02-19; name=Zona Traffico Limitato; vehicle=yes; vehicle:conditional=private @ (Mo-Fr 21:00-02:00; Sa 14:00-24:00; Su,PH)
- w1492016353 : access=no; area=yes
- r19152919 ZTL Zona A e B: alt_name=ZTL Padova; alt_name:en=Limited Traffic Zone Padova; alt_name:it=Zona Traffico Limitato Padova; author=Comune di Padova - Settore Mobilità; name=ZTL Zona A e B; website=https://www.comune.padova.it/zona-traffico-limitato-ztl-centro-storico
- r19549900 ZTL A: alt_name=ZTL Lucca - Zona A; alt_name:en=Limited Traffic Zone Lucca - Zona A; alt_name:it=Zona Traffico Limitato Lucca - Zona A; bicycle=yes; disabled=yes; emergency=yes; name=ZTL A; note=La ZTL è tracciata secondo la revisione del Disciplinare ZTL del 16/04/2024 a cura dell'Ufficio Lavori Pubblici e Traffico del Comune di Lucca; operator=Polizia Municipale di Lucca; source=Comune di Lucca; source:url=https://www.comune.lucca.it/app/uploads/2025/02/Disciplinare2024.pdf; vehicle=permit
- r20670093 ZTL Gravina in Puglia: disabled=yes; emergency=yes; name=ZTL Gravina in Puglia; operator=Comune di Gravina in Puglia; source=Comune di Gravina in Puglia; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 06:00-19:00); website=https://www.comune.gravina.ba.it/documents/d/guest/ztl-brochure-1-pdf
- r20670025 ZTL Lecce: disabled=yes; emergency=yes; goods=no; goods:conditional=destination @ (Mo-Sa 05:30-09:30,15:00-16:00; Su,PH 06:00-09:30); name=ZTL Lecce; source=Città di Lecce; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 10:00-13:00,16:30-20:00); website=https://www.comune.lecce.it/news/dettaglio/2025/07/17/modifiche-ztl-nuove-ordinanze
- r20670228 ZTL Monopoli: disabled=yes; emergency=yes; name=ZTL Monopoli; vehicle=private; vehicle:conditional=yes @ (Mo-Sa 08:00-10:00,15:00-17:00)
- r20729298 ZTL Villaggio Scolastico: alt_name=ZTL Pontedera; disabled=yes; emergency=yes; name=ZTL Villaggio Scolastico; name:en=ZTL School Area; note=Restriction active only during school period (Sep–Jun) and per municipal calendar/holidays.; operator=Comune di Pontedera; website=https://www.comune.pontedera.pi.it/ztl-villaggio-scolastico/
- w1518692658 : 
- w1524393724 centro storico: name=centro storico
- w1524743660 ZTL Peschiera del Garda: area=yes; motor_vehicle:conditional=permit; no @ (00:00-06:00; 09:00-24:00); name=ZTL Peschiera del Garda; operator=Polizia Locale di Peschiera del Garda; source=Comune di Peschiera del Garda; website=https://www.comune.peschieradelgarda.vr.it/it/topics/ztl
- w1524743661 ZTL Desenzano: area=yes; goods:conditional=destination @ (06:00-10:00; 14:00-16:00); motor_vehicle=permit; name=ZTL Desenzano; operator=Polizia Locale di Desenzano; source=Città di Desenzano del Garda; source:url=https://www.comune.desenzano.brescia.it/Servizi/Richiedere-permesso-di-accesso-ad-area-ZTL-residentitype=boundary
- w1524749943 ZTL Lazise: area=yes; motor_vehicle=permit; name=ZTL Lazise; operator=Polizia Locale di Lazise; source=Comune di Lazise; website=https://www.comune.lazise.vr.it/argomento/ztl/
- w1524869600 ZTL Centro Abitato Tellaro: access=permit; foot=yes; motor_vehicle=permit; name=ZTL Centro Abitato Tellaro; source=https://www.halleyweb.com/c011016/images/traffico/REGOLAMENTO%20ZTL%20PIANO%20DEL%20TRAFFICO.PDF /--\ FOOTER PAGE 1 / Bing Streetside
- w1524892941 ZTL Via Matteotti Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Via Matteotti Lerici; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1524892942 ZTL Galleria Primacina Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Galleria Primacina Lerici; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1524892943 ZTL Via Biaggini 2ª Traversa: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Via Biaggini 2ª Traversa; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1524892944 ZTL Via Venti Settembre Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Via Venti Settembre Lerici; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1524892945 ZTL Via Gozzano 1ª Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Via Gozzano 1ª Lerici; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1524892946 ZTL Via Milano Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 00:00-24:00); private @ (Sep 01-Jun 14 Sa 13:00-24:00); private @ (Sep 01-Jun 14 Su,PH 00:00-24:00); bicycle=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 00:00-24:00); private @ (Sep 01-Jun 14 Sa 13:00-24:00); private @ (Sep 01-Jun 14 Su,PH 00:00-24:00); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 00:00-24:00); private @ (Sep 01-Jun 14 Sa 13:00-24:00); private @ (Sep 01-Jun 14 Su,PH 00:00-24:00); name=ZTL Via Milano Lerici; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 00:00-24:00); private @ (Sep 01-Jun 14 Sa 13:00-24:00); private @ (Sep 01-Jun 14 Su,PH 00:00-24:00)
- w1524892947 ZTL Via Bagnara Lerici: access=yes; access:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); bicycle=yes; bus=yes; disabled=yes; disabled:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); foot=yes; motor_vehicle=yes; motor_vehicle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); motorcycle=yes; motorcycle:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30); name=ZTL Via Bagnara Lerici; note=BUS yes ONLY IF LOCAL ATC / BUS si SOLO SE LOCALE ATC; tourist_bus=yes; tourist_bus:conditional=private @ (Jun 15-Aug 31 01:00-05:00,10:00-18:30)
- w1525131830 ZTL Licciana Nardi: access=private; area=yes; bicycle=yes; foot=yes; name=ZTL Licciana Nardi; source=mapillary, OSM history
- w1533512920 : access=conditional; alt_name=ZTL Pontremoli; area=yes; foot=yes; maxspeed=30; motor_vehicle=yes; motor_vehicle:conditional=no @ (PH 11:30-20:00; Apr 01-Sep 30 Sa 16:00-20:00; Aug 01-Aug 30 Mo-Su 14:00-24:00); source=https://www.ilcorriereapuano.it/2021/05/pontremoli-funzionera-la-zona-traffico-limitato/
- r21051514 Ztl del Centro Storico: name=Ztl del Centro Storico
- w1535641006 : area=yes; motor_vehicle:conditional=permit @ (08:00-16:00)
- w1535641007 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641008 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641009 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641010 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641011 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641012 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641013 : area=yes
- w1535641014 : area=yes
- w1535641015 : area=yes
- w1535641016 : area=yes
- w1535641017 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641018 : area=yes
- w1535641019 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641020 : area=yes
- w1535641021 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641022 : area=yes; motor_vehicle:conditional=permit @ (08:00-20:00)
- w1535641023 : area=yes
- w1537271954 : 
- w1537740937 : bicycle=yes; vehicle=destination
- r21222482 ZTL Verde Erice: motor_vehicle=permit; name=ZTL Verde Erice
- r21222483 ZTL Rossa Erice: motor_vehicle=permit; motor_vehicle:conditional=permit @ (Jul 15-Sep 15: Mo-Su 02:00-11:00); name=ZTL Rossa Erice
- r2459882 ZTL Diurna Centro Storico: car_sharing=yes; emergency=yes; image=https://www.flickr.com/photos/76225195@N07/15045664091/; motorcar=yes; motorcar:conditional=private @ (Mo-Fr 06:30-18:00; Sa 14:00-18:00); name=ZTL Diurna Centro Storico; psv=yes; taxi=yes
- r21381011 Z.T.L. 1: emergency=yes; name=Z.T.L. 1; vehicle:conditional=permit @ (May-Oct Mo-Sa 18:00-05:00)
- w1559042949 ZTL Centro Storico: motor_vehicle=destination; name=ZTL Centro Storico; zone:traffic=IT:ZTL
- w1562964064 Zona a Traffico e Velocità Limitate "Marina Nord": description=Zona a Traffico e Velocità Limitate e Divieto di Transito, Sosta, Fermata ai Veicoli non autorizzati; disabled=yes; emergency=yes; maxspeed=30; name=Zona a Traffico e Velocità Limitate "Marina Nord"; source=Mapillary; vehicle=private; vehicle:conditional=yes @ delivery
- w1565036059 ZTL Sarteano: area=yes; name=ZTL Sarteano
- w1569164791 : description=Zona a traffico limitato del centro storico di Pergine Valsugana; website=https://www.comune.pergine.tn.it/Servizi/Richiedere-permesso-di-accesso-ad-area-ZTL
- w1569164792 ZTL Centro storico di Ponte di Legno: name=ZTL Centro storico di Ponte di Legno; website=https://ztl-pontedilegno.sismic.it/
- w1569164793 ZTL Centro storico di Ponte di Legno: area=yes; name=ZTL Centro storico di Ponte di Legno; website=https://ztl-pontedilegno.sismic.it/
- w1569170554 ZTL Livigno: motor_vehicle=private; name=ZTL Livigno; operator=Comune di Livigno; website=https://www.comune.livigno.so.it/it/page/z-t-l-zona-traffico-limitato
- r21710224 Zona a Traffico Limitato: name=Zona a Traffico Limitato
- r21721800 ZTL Abano Terme: name=ZTL Abano Terme
- r21776069 ZTL Monselice: name=ZTL Monselice; vehicle:conditional=no @ (Mo-Fr 20:00-07:00; Sa 13:00-24:00; Su; Mo 00:00-07:00; PH)
- w1571405739 ZTL Sarzana: access:conditional=yes @ (08:00-14:00); bicycle=yes; description=Alcuni veicoli non riescono ad entrare nei vicoli, Controllare le dimensioni prima di entrare nelle vie -- Some vehicles cannot fit into the alleys. Check the dimensions before entering the streets.; fixme=maybe remove very small alleys...; foot=yes; name=ZTL Sarzana
- w1573886624 Castelfranco Veneto: access:conditional=no @ (Su,PH 12:30-24:00); except=emergency;disabled;permit; name=Castelfranco Veneto; website=https://www.comune.castelfrancoveneto.tv.it/argomento/ztl/
- r21860702 Zona a Traffico Limitato: name=Zona a Traffico Limitato
- r21861073 Zona a Traffico Limitato: motor_vehicle:conditional=permit @ (Mo-Fr 09:00-19:00); name=Zona a Traffico Limitato
- r21913303 Zona a Traffico Limitato: motor_vehicle:conditional=permit @ (Apr-Oct Su,PH 06:30-18:30); name=Zona a Traffico Limitato
- r21952429 Centro storico: name=Centro storico; name:en=Historic centre; place=neighbourhood; wikimedia_commons=File:Scorcio Grottaglie.jpg

## Strade nel centro di Brescia

| way | nome | tipo | posizione | divieti |
|---|---|---|---|---|
| 46411523 |  | residential | 45.52845,10.21382 |  |
| 46494058 |  | unclassified | 45.54197,10.21008 |  |
| 46626415 |  | residential | 45.5394,10.22166 |  |
| 52161343 |  | residential | 45.52999,10.2367 |  |
| 160505864 |  | residential | 45.53934,10.22216 | access=unknown; motor_vehicle=permit |
| 163421258 |  | unclassified | 45.53412,10.20707 |  |
| 206138643 |  | secondary | 45.53282,10.234 |  |
| 206524646 |  | unclassified | 45.53411,10.20694 |  |
| 206524647 |  | unclassified | 45.53419,10.20689 |  |
| 206524648 |  | unclassified | 45.53426,10.20706 |  |
| 220321740 |  | unclassified | 45.53226,10.21536 |  |
| 226513611 |  | residential | 45.53854,10.21588 |  |
| 255716969 |  | secondary_link | 45.54627,10.21345 |  |
| 255718656 |  | secondary_link | 45.54204,10.21123 |  |
| 257924274 |  | tertiary | 45.5476,10.20831 |  |
| 258881142 |  | living_street | 45.54619,10.22229 |  |
| 392619905 |  | residential | 45.54004,10.21917 |  |
| 395633578 |  | unclassified | 45.53415,10.20674 |  |
| 404531862 |  | residential | 45.54789,10.2137 |  |
| 425970286 |  | unclassified | 45.53416,10.20689 |  |
| 495145918 |  | residential | 45.54054,10.21351 |  |
| 527474346 |  | secondary | 45.528,10.20574 |  |
| 540205861 |  | secondary | 45.52813,10.20563 |  |
| 658251094 |  | unclassified | 45.53237,10.21952 |  |
| 658251133 |  | tertiary_link | 45.53086,10.23038 |  |
| 658498665 |  | unclassified | 45.53301,10.23617 |  |
| 693359360 |  | residential | 45.54253,10.22029 |  |
| 742965493 |  | residential | 45.54779,10.20986 |  |
| 742977439 |  | residential | 45.54779,10.21011 |  |
| 1025134586 |  | secondary | 45.5281,10.20582 |  |
| 1025134587 |  | secondary | 45.52805,10.20582 |  |
| 1227173306 |  | residential | 45.54499,10.22002 |  |
| 1231664592 |  | residential | 45.54538,10.22668 |  |
| 1346240181 |  | unclassified | 45.54461,10.22004 |  |
| 1346240182 |  | unclassified | 45.54476,10.21997 |  |
| 1346240183 |  | unclassified | 45.54463,10.22022 |  |
| 1346240184 |  | unclassified | 45.54469,10.22017 |  |
| 1346240186 |  | residential | 45.54461,10.22004 |  |
| 1377477672 |  | secondary_link | 45.52824,10.2057 |  |
| 1458090296 |  | residential | 45.5398,10.21057 |  |
| 1458090298 |  | residential | 45.54042,10.21073 |  |
| 1458090300 |  | residential | 45.54134,10.21099 |  |
| 1460236592 |  | residential | 45.54771,10.20994 |  |
| 1460236593 |  | residential | 45.54787,10.21001 |  |
| 1460809857 |  | secondary | 45.54306,10.20598 |  |
| 1463450356 |  | secondary | 45.54313,10.20601 |  |
| 1500261233 |  | secondary | 45.52802,10.20564 |  |
| 1500261234 |  | secondary | 45.52815,10.20575 |  |
| 1502206553 |  | secondary | 45.52805,10.20561 |  |
| 28072115 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.5282,10.21596 |  |
| 168874144 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.52942,10.21645 |  |
| 168874145 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53057,10.2169 |  |
| 181779355 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53261,10.21768 |  |
| 208924394 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53219,10.21752 |  |
| 208924395 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.52944,10.21636 |  |
| 208924397 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53143,10.21714 |  |
| 208924399 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53077,10.21688 |  |
| 208924401 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.52822,10.21588 |  |
| 219988285 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.52901,10.21619 |  |
| 219988286 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.53142,10.21723 |  |
| 219988288 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.52995,10.21665 |  |
| 219988290 | Cavalcavia John Fitzgerald Kennedy | tertiary | 45.5306,10.2168 |  |
| 208924396 | Cavalcavia Kennedy | tertiary | 45.53263,10.21758 |  |
| 208924398 | Cavalcavia Kennedy | tertiary | 45.53268,10.21772 |  |
| 41086969 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.53077,10.2373 |  |
| 85796121 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.52844,10.23902 |  |
| 85796122 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.53042,10.23746 |  |
| 187646404 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.53072,10.23721 |  |
| 187646405 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary_link | 45.53089,10.23737 |  |
| 187672258 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.53057,10.23737 |  |
| 438693489 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.52942,10.23819 |  |
| 438693492 | Cavalcavia Padre Massimiliano Maria Kolbe | tertiary | 45.53038,10.2375 |  |
| 31542158 | Contrada Pozzo dell'Olmo | residential | 45.54311,10.22077 |  |
| 693359346 | Contrada Pozzo dell'Olmo | residential | 45.54287,10.22074 |  |
| 47647168 | Contrada Sant'Urbano | residential | 45.5404,10.22303 |  |
| 56476219 | Contrada Santa Chiara | residential | 45.54318,10.22178 |  |
| 1093431175 | Contrada Santa Chiara | residential | 45.54214,10.22098 |  |
| 31437069 | Contrada Santa Croce | residential | 45.53488,10.21472 |  |
| 56506025 | Contrada Santa Croce | residential | 45.53701,10.21616 | motorcar=private |
| 193329722 | Contrada Santa Croce | residential | 45.53655,10.21585 | motorcar=private |
| 551443600 | Contrada Santa Croce | residential | 45.53479,10.21466 |  |
| 31455360 | Contrada Soncin Rotto | residential | 45.5371,10.216 | motorcar=private |
| 58459347 | Contrada Soncin Rotto | residential | 45.53678,10.21717 | motorcar=private |
| 56696421 | Contrada del Carmine | residential | 45.54251,10.21898 |  |
| 150831664 | Contrada del Carmine | unclassified | 45.54429,10.21319 |  |
| 669169321 | Contrada del Carmine | unclassified | 45.54354,10.21575 |  |
| 669169322 | Contrada del Carmine | residential | 45.54311,10.2172 | motor_vehicle=private |
| 56497777 | Contrada del Cavalletto | residential | 45.53661,10.2176 | motorcar=private |
| 46627305 | Contrada del Mangano | residential | 45.53961,10.21828 | motor_vehicle=private |
| 31455359 | Contrada della Mansione | residential | 45.53606,10.21244 | motorcar=private |
| 31437070 | Contrada delle Bassiche | unclassified | 45.53633,10.21133 | motorcar=private |
| 56696423 | Contrada delle Bassiche | unclassified | 45.53954,10.21237 | motorcar=private |
| 46627311 | Contrada delle Cossere | residential | 45.53971,10.21727 | motorcar=private |
| 342483590 | Contrada delle Cossere | residential | 45.53992,10.2172 | motorcar=private |
| 31455378 | Contrada di San Giovanni | residential | 45.54194,10.21745 | motorcar=private |
| 583455103 | Contrada di San Giovanni | residential | 45.54141,10.2173 | motorcar=private |
| 56696424 | Corsetto Sant'Agata | residential | 45.54008,10.21887 | motorcar=private |
| 46629334 | Corso Camillo Benso Conte di Cavour | unclassified | 45.5328,10.22305 |  |
| 56494607 | Corso Camillo Benso Conte di Cavour | residential | 45.53329,10.22317 |  |
| 56494611 | Corso Camillo Benso Conte di Cavour | residential | 45.53445,10.22304 | motorcar=private |
| 56696429 | Corso Giacomo Matteotti | unclassified | 45.53941,10.21378 |  |
| 65745229 | Corso Giacomo Matteotti | residential | 45.5369,10.21279 |  |
| 28143327 | Corso Giuseppe Garibaldi | residential | 45.54108,10.2135 | motorcar=private |
| 77341438 | Corso Giuseppe Garibaldi | residential | 45.54137,10.21242 |  |
| 77341439 | Corso Giuseppe Garibaldi | residential | 45.54059,10.21501 |  |
| 117938551 | Corso Giuseppe Garibaldi | residential | 45.54074,10.21503 | motorcar=private |
| 46625733 | Corso Goffredo Mameli | residential | 45.54048,10.2193 | motorcar=private |
| 23972802 | Corso Magenta | residential | 45.53582,10.22905 |  |
| 31358442 | Corso Magenta | residential | 45.5361,10.22423 | motorcar=private |
| 56494617 | Corso Magenta | residential | 45.53578,10.22692 |  |
| 590144805 | Corso Martiri della Libertà | residential | 45.5378,10.21634 |  |
| 899484142 | Corso Martiri della Libertà | unclassified | 45.53541,10.21222 |  |
| 899484143 | Corso Martiri della Libertà | unclassified | 45.53702,10.21491 |  |
| 25209754 | Corso Palestro | residential | 45.53842,10.2156 | motorcar=private |
| 342489233 | Corso Palestro | residential | 45.53783,10.21673 |  |
| 203485066 | Fossa Bagni | residential | 45.54517,10.22029 |  |
| 586583438 | Fossa Bagni | residential | 45.54523,10.22008 |  |
| 23595218 | Galleria Tito Speri | unclassified | 45.54409,10.22427 |  |
| 28143833 | Galleria Tito Speri | unclassified | 45.54425,10.22431 |  |
| 1212063668 | Galleria Tito Speri | unclassified | 45.54416,10.22429 |  |
| 1495847145 | Galleria Tito Speri | unclassified | 45.54499,10.22466 |  |
| 1495847149 | Galleria Tito Speri | unclassified | 45.545,10.22452 |  |
| 1495847146 | Galleria Tito Speri 2 | unclassified | 45.54501,10.22461 |  |
| 1495847147 | Galleria Tito Speri 2 | unclassified | 45.54485,10.22456 |  |
| 41158157 | Largo Torrelunga | residential | 45.53581,10.23175 |  |
| 258016577 | Largo Torrelunga | unclassified | 45.53566,10.23191 |  |
| 117952972 | Largo dell'Autiere d'Italia | tertiary | 45.54791,10.2141 |  |
| 189260793 | Largo dell'Autiere d'Italia | tertiary | 45.54797,10.21428 |  |
| 1462528569 | Largo dell'Autiere d'Italia | tertiary | 45.54798,10.21401 |  |
| 865617549 | Piazza Giovanni Labus | residential | 45.53805,10.22513 |  |
| 23972770 | Piazza Martiri di Belfiore | unclassified | 45.53937,10.2228 |  |
| 127934506 | Piazza Martiri di Belfiore | unclassified | 45.53909,10.22272 |  |
| 995315070 | Piazza Martiri di Belfiore | unclassified | 45.53926,10.22277 |  |
| 31358412 | Piazza Paolo VI | residential | 45.53896,10.22143 | motorcar=private |
| 31358417 | Piazza Paolo VI | residential | 45.53936,10.2212 | motorcar=private |
| 160505859 | Piazza Paolo VI | residential | 45.53941,10.22159 | motorcar=private |
| 392619312 | Piazza Paolo VI | residential | 45.53798,10.22098 | access=private |
| 995315071 | Piazza Paolo VI | residential | 45.53896,10.22143 | motorcar=private |
| 46629058 | Piazza Tebaldo Brusato | residential | 45.53823,10.22914 |  |
| 127934502 | Piazza Tebaldo Brusato | residential | 45.5385,10.22972 |  |
| 154045305 | Piazza Tebaldo Brusato | residential | 45.53753,10.22909 |  |
| 318942748 | Piazza Tebaldo Brusato | residential | 45.53713,10.22907 |  |
| 318942749 | Piazza Tebaldo Brusato | residential | 45.53716,10.22907 |  |
| 318942750 | Piazza Tebaldo Brusato | residential | 45.53703,10.22906 |  |
| 318942751 | Piazza Tebaldo Brusato | residential | 45.5369,10.22944 |  |
| 586583408 | Piazza Tebaldo Brusato | residential | 45.53686,10.22957 |  |
| 586583412 | Piazza Tebaldo Brusato | residential | 45.53699,10.22906 |  |
| 586583416 | Piazza Tebaldo Brusato | residential | 45.53775,10.22965 |  |
| 865292083 | Piazza Tebaldo Brusato | residential | 45.53686,10.22957 |  |
| 1543174694 | Piazza Tebaldo Brusato | residential | 45.53854,10.2292 |  |
| 1543233468 | Piazza Tebaldo Brusato | residential | 45.53698,10.22912 |  |
| 865621253 | Piazza del Foro | residential | 45.53884,10.22563 |  |
| 117965987 | Piazza del Mercato | unclassified | 45.5374,10.21892 |  |
| 46625727 | Piazza della Loggia | residential | 45.53972,10.21927 | motor_vehicle=private |
| 48559209 | Piazzale Arnaldo | secondary | 45.5361,10.2321 |  |
| 59875175 | Piazzale Arnaldo | residential | 45.53623,10.23144 |  |
| 127934503 | Piazzale Arnaldo | residential | 45.53632,10.2311 |  |
| 144531564 | Piazzale Arnaldo | residential | 45.53624,10.23097 |  |
| 161630895 | Piazzale Arnaldo | residential | 45.5363,10.23141 |  |
| 196322850 | Piazzale Arnaldo | residential | 45.53613,10.23128 |  |
| 196322853 | Piazzale Arnaldo | residential | 45.53613,10.23154 |  |
| 865292086 | Piazzale Arnaldo | residential | 45.53642,10.22925 |  |
| 150831665 | Piazzale Canton Mombello | secondary | 45.53254,10.23407 |  |
| 199880604 | Piazzale Canton Mombello | secondary | 45.53264,10.23373 |  |
| 206138641 | Piazzale Canton Mombello | secondary | 45.53272,10.23416 |  |
| 1393121025 | Piazzale Canton Mombello | secondary | 45.53279,10.2338 |  |
| 1462528568 | Piazzale Canton Mombello | secondary | 45.53254,10.23384 |  |
| 23592937 | Piazzale Cesare Battisti | secondary | 45.54614,10.22066 |  |
| 50635120 | Piazzale Cesare Battisti | secondary | 45.5464,10.22076 |  |
| 255716203 | Piazzale Cesare Battisti | secondary | 45.54549,10.22014 |  |
| 1499613084 | Piazzale Cesare Battisti | secondary | 45.54536,10.22031 |  |
| 1499632052 | Piazzale Cesare Battisti | secondary | 45.54549,10.22037 |  |
| 141694255 | Piazzale Cremona | unclassified | 45.5323,10.22209 |  |
| 145446784 | Piazzale Cremona | unclassified | 45.53201,10.22309 |  |
| 168628171 | Piazzale Giuseppe Garibaldi | secondary | 45.54172,10.21106 |  |
| 255718655 | Piazzale Giuseppe Garibaldi | secondary | 45.54183,10.21112 |  |
| 967106150 | Piazzale Giuseppe Garibaldi | secondary | 45.54156,10.21163 |  |
| 967106151 | Piazzale Giuseppe Garibaldi | secondary | 45.54168,10.21168 |  |
| 996717680 | Piazzale Giuseppe Garibaldi | residential | 45.54139,10.21091 |  |
| 1543174696 | Piazzale Giuseppe Garibaldi | secondary | 45.54173,10.21099 |  |
| 23638673 | Piazzale della Repubblica | secondary | 45.5351,10.21172 |  |
| 58459352 | Piazzale della Repubblica | unclassified | 45.53449,10.21074 |  |
| 75513408 | Piazzale della Repubblica | secondary | 45.53514,10.21199 |  |
| 119584607 | Piazzale della Repubblica | unclassified | 45.53444,10.21124 |  |
| 693359392 | Piazzale della Repubblica | secondary | 45.53503,10.21143 |  |
| 727485280 | Piazzale della Repubblica | secondary | 45.53496,10.21172 |  |
| 727485281 | Piazzale della Repubblica | secondary | 45.535,10.21134 |  |
| 727485282 | Piazzale della Repubblica | secondary | 45.535,10.21166 |  |
| 727696055 | Piazzale della Repubblica | secondary | 45.53464,10.2114 |  |
| 727696056 | Piazzale della Repubblica | secondary | 45.53481,10.21178 |  |
| 899484123 | Piazzale della Repubblica | secondary | 45.53466,10.21165 |  |
| 899484124 | Piazzale della Repubblica | secondary | 45.53463,10.21151 |  |
| 899484125 | Piazzale della Repubblica | secondary | 45.53476,10.21123 |  |
| 899484126 | Piazzale della Repubblica | secondary | 45.5349,10.21122 |  |
| 899484133 | Piazzale della Repubblica | secondary | 45.53464,10.21157 |  |
| 899484138 | Piazzale della Repubblica | secondary | 45.53523,10.21206 |  |
| 899484139 | Piazzale della Repubblica | secondary | 45.5352,10.21209 |  |
| 899484141 | Piazzale della Repubblica | residential | 45.53536,10.21216 |  |
| 947304197 | Piazzale della Repubblica | residential | 45.53457,10.21066 |  |
| 584134950 | Piazzetta Legnano | residential | 45.53901,10.22367 |  |
| 917137542 | Piazzetta San Giorgio | residential | 45.54113,10.22111 |  |
| 954258308 | Piazzetta San Giorgio | residential | 45.54133,10.22144 |  |
| 56696426 | Piazzetta Tito Speri | residential | 45.53992,10.22176 |  |
| 324873600 | Piazzetta Tito Speri | residential | 45.5402,10.22173 |  |
| 46625736 | Rua Confettora | residential | 45.54158,10.22006 | motorcar=private |
| 46625725 | Rua Sovera | residential | 45.54106,10.21911 | motorcar=private |
| 56476224 | Rua Sovera | residential | 45.54214,10.2192 |  |
| 56696419 | Salita della Memoria | unclassified | 45.54032,10.22309 |  |
| 31455354 | Tresanda San Nicola | residential | 45.53774,10.21519 | motorcar=private |
| 46627313 | Tresanda del Sale | residential | 45.53691,10.21879 | motorcar=private |
| 46627315 | Tresanda del Territorio | residential | 45.53651,10.21873 | motorcar=private |
| 23972800 | Via Agostino Gallo | residential | 45.53806,10.22574 | motorcar=private |
| 46629062 | Via Agostino Gallo | residential | 45.53757,10.22559 | motorcar=private |
| 46629069 | Via Agostino Gallo | residential | 45.53858,10.22573 | motorcar=private |
| 833508433 | Via Agostino Gallo | residential | 45.53684,10.22539 | motorcar=private |
| 46629114 | Via Alberto Mario | residential | 45.53675,10.23096 |  |
| 1147087663 | Via Alberto Mario | residential | 45.53777,10.22965 |  |
| 1147088099 | Via Alberto Mario | residential | 45.53759,10.23094 |  |
| 31455364 | Via Aleardo Aleardi | residential | 45.5345,10.22244 |  |
| 56494599 | Via Aleardo Aleardi | residential | 45.53293,10.22227 |  |
| 1287034848 | Via Aleardo Aleardi | residential | 45.53344,10.22243 |  |
| 1509460126 | Via Aleardo Aleardi | residential | 45.53391,10.22204 |  |
| 31471532 | Via Alessandro Luzzago | residential | 45.54594,10.20669 |  |
| 46818559 | Via Alessandro Luzzago | residential | 45.54458,10.20532 |  |
| 256448657 | Via Alessandro Luzzago | unclassified | 45.54324,10.20567 |  |
| 23638083 | Via Alessandro Manzoni | residential | 45.54379,10.20875 |  |
| 45406367 | Via Alessandro Manzoni | residential | 45.5437,10.20919 |  |
| 46493794 | Via Alessandro Manzoni | unclassified | 45.54381,10.20885 |  |
| 46818551 | Via Alessandro Manzoni | residential | 45.54402,10.20782 |  |
| 31455371 | Via Alessandro Monti | residential | 45.53325,10.22762 | motorcar=private |
| 46625728 | Via Alessandro Volta | residential | 45.53938,10.22013 | motorcar=private |
| 551443586 | Via Alessandro Volta | residential | 45.53943,10.21944 | motor_vehicle=private |
| 174371891 | Via Alexander Langer | residential | 45.54086,10.22353 |  |
| 39704729 | Via Alfredo Oriani | residential | 45.53949,10.23439 |  |
| 154542374 | Via Alfredo Oriani | residential | 45.53788,10.23285 |  |
| 48142474 | Via Amba d'Oro | residential | 45.53555,10.2395 |  |
| 701189751 | Via Amba d'Oro | residential | 45.53558,10.23952 |  |
| 701189752 | Via Amba d'Oro | residential | 45.53602,10.23952 |  |
| 61111144 | Via Angelo Inganni | tertiary | 45.53103,10.23006 |  |
| 193227565 | Via Angelo Inganni | residential | 45.53101,10.23067 |  |
| 42710860 | Via Angelo Maria Benincori | residential | 45.53194,10.23798 |  |
| 42710861 | Via Angelo Maria Benincori | residential | 45.53194,10.23798 |  |
| 23856135 | Via Antonio Callegari | unclassified | 45.53231,10.2277 |  |
| 56696422 | Via Antonio Callegari | residential | 45.53318,10.22821 |  |
| 56696425 | Via Antonio Callegari | residential | 45.53573,10.22896 |  |
| 40653956 | Via Antonio Fogazzaro | residential | 45.53959,10.23445 |  |
| 23638618 | Via Antonio Frigerio | unclassified | 45.54613,10.22792 |  |
| 258881137 | Via Antonio Frigerio | unclassified | 45.54459,10.22722 |  |
| 46628227 | Via Antonio Gramsci | unclassified | 45.53367,10.2181 |  |
| 46628228 | Via Antonio Gramsci | unclassified | 45.53506,10.21836 |  |
| 119584587 | Via Antonio Gramsci | unclassified | 45.53397,10.21814 |  |
| 136164972 | Via Antonio Gramsci | unclassified | 45.53403,10.21791 |  |
| 150593167 | Via Antonio Gramsci | unclassified | 45.53376,10.2179 |  |
| 150593168 | Via Antonio Gramsci | unclassified | 45.5336,10.21791 |  |
| 154054684 | Via Antonio Gramsci | unclassified | 45.53503,10.21847 |  |
| 962668466 | Via Antonio Gramsci | unclassified | 45.53623,10.21874 |  |
| 163421266 | Via Antonio Marchetti | residential | 45.54171,10.20672 |  |
| 163421272 | Via Antonio Marchetti | residential | 45.54112,10.20932 |  |
| 150831671 | Via Antonio Molinari | residential | 45.54471,10.22857 |  |
| 258881138 | Via Antonio Molinari | residential | 45.54407,10.22919 |  |
| 31455351 | Via Antonio Tagliaferri | residential | 45.53837,10.20854 |  |
| 1390071882 | Via Aquileia | residential | 45.5474,10.2117 |  |
| 28146251 | Via Armando Diaz | tertiary | 45.53091,10.22544 |  |
| 117938636 | Via Armando Diaz | tertiary | 45.53081,10.23102 |  |
| 172163008 | Via Armando Diaz | residential | 45.53166,10.23297 |  |
| 172163011 | Via Armando Diaz | residential | 45.53092,10.23221 |  |
| 190289742 | Via Armando Diaz | tertiary | 45.53087,10.23304 |  |
| 257101516 | Via Armando Diaz | tertiary | 45.53081,10.23179 |  |
| 257101517 | Via Armando Diaz | residential | 45.53069,10.23094 |  |
| 257101518 | Via Armando Diaz | tertiary | 45.53072,10.2305 |  |
| 257101519 | Via Armando Diaz | tertiary | 45.53075,10.23148 |  |
| 257101520 | Via Armando Diaz | tertiary | 45.53078,10.23031 |  |
| 406284272 | Via Armando Diaz | tertiary | 45.53066,10.22836 |  |
| 46250100 | Via Armando Soldini | residential | 45.52855,10.22601 |  |
| 46250102 | Via Armando Soldini | residential | 45.52906,10.22414 |  |
| 42710858 | Via Arrigo Boito | residential | 45.53177,10.2385 |  |
| 23241103 | Via Aurelio Saffi | tertiary | 45.5335,10.21788 |  |
| 28146626 | Via Aurelio Saffi | unclassified | 45.53175,10.21753 |  |
| 28146684 | Via Aurelio Saffi | unclassified | 45.53266,10.21745 |  |
| 50635128 | Via Aurelio Saffi | tertiary | 45.53278,10.21776 |  |
| 178322555 | Via Aurelio Saffi | tertiary | 45.53346,10.21805 |  |
| 178322558 | Via Aurelio Saffi | tertiary | 45.53344,10.21812 |  |
| 186937645 | Via Aurelio Saffi | tertiary | 45.5328,10.21765 |  |
| 25873551 | Via Baldassare Zamboni | residential | 45.54686,10.20874 |  |
| 30972508 | Via Baldassare Zamboni | residential | 45.54751,10.2063 |  |
| 175333910 | Via Bartolomeo Grazioli | residential | 45.5462,10.2292 |  |
| 258881139 | Via Bartolomeo Grazioli | residential | 45.54613,10.22792 |  |
| 46628232 | Via Benedetto Croce | residential | 45.5344,10.21977 |  |
| 31455344 | Via Berardo Maggi | residential | 45.53051,10.22837 |  |
| 643381985 | Via Berardo Maggi | residential | 45.53078,10.22835 |  |
| 1377013548 | Via Berardo Maggi | tertiary | 45.52807,10.22864 |  |
| 46818568 | Via Bernardino Faino | residential | 45.54628,10.20782 |  |
| 41086977 | Via Bernardino Zendrini | residential | 45.53011,10.23873 |  |
| 41571326 | Via Bernardino Zendrini | residential | 45.53032,10.23768 |  |
| 46041174 | Via Bernardino Zendrini | residential | 45.52987,10.23854 |  |
| 965323623 | Via Bernardino Zendrini | residential | 45.53056,10.23751 |  |
| 23369650 | Via Bredina | unclassified | 45.54705,10.22046 |  |
| 23243513 | Via Brigata Meccanizzata Brescia | unclassified | 45.54613,10.21428 |  |
| 46623951 | Via Brigata Meccanizzata Brescia | unclassified | 45.54567,10.21589 |  |
| 172287759 | Via Brigida Avogadro | residential | 45.53817,10.23127 |  |
| 25209748 | Via Cairoli | unclassified | 45.53932,10.21411 |  |
| 31455332 | Via Cairoli | unclassified | 45.53965,10.21051 |  |
| 117920998 | Via Cairoli | unclassified | 45.5395,10.21241 |  |
| 25209764 | Via Calatafimi | secondary | 45.5429,10.21239 |  |
| 426499961 | Via Calatafimi | secondary | 45.54163,10.21184 |  |
| 731588419 | Via Calatafimi | living_street | 45.54291,10.21252 |  |
| 46411530 | Via Caleppe | residential | 45.52807,10.20782 |  |
| 1034584975 | Via Caleppe | residential | 45.52855,10.20609 |  |
| 1500282457 | Via Caleppe | residential | 45.52858,10.20611 |  |
| 1500282458 | Via Caleppe | residential | 45.52852,10.20622 |  |
| 342482939 | Via Calzavellia | residential | 45.53989,10.21661 | motorcar=private |
| 342483591 | Via Calzavellia | residential | 45.53917,10.21646 | motorcar=private |
| 23251289 | Via Camillo Biseo | residential | 45.5456,10.22702 |  |
| 75315415 | Via Camillo Brozzoni | residential | 45.53233,10.20615 |  |
| 75315417 | Via Camillo Brozzoni | residential | 45.53236,10.20597 |  |
| 849819914 | Via Camillo Brozzoni | residential | 45.53264,10.20649 |  |
| 1324644972 | Via Camillo Brozzoni | residential | 45.53246,10.20622 |  |
| 31542155 | Via Camillo Pulusella | residential | 45.5423,10.22012 |  |
| 23124933 | Via Campo di Marte | residential | 45.54685,10.21804 |  |
| 45406184 | Via Canipari | residential | 45.53084,10.20587 |  |
| 742972399 | Via Canipari | residential | 45.53051,10.20754 |  |
| 56696420 | Via Cardinale Querini | residential | 45.53894,10.22156 | motorcar=private |
| 31358414 | Via Carlo Cattaneo | residential | 45.53851,10.22469 | motorcar=private |
| 1110041730 | Via Carlo Cattaneo | residential | 45.53799,10.22797 | motorcar=private |
| 256976765 | Via Carlo Cocchetti | residential | 45.54773,10.20514 |  |
| 46493891 | Via Carlo Donegani | residential | 45.54193,10.20586 |  |
| 194902051 | Via Carlo Montanari | residential | 45.54564,10.22704 |  |
| 23801466 | Via Carlo Zima | residential | 45.53134,10.22437 |  |
| 28072145 | Via Carlo Zima | residential | 45.52998,10.22419 |  |
| 75673804 | Via Carlo Zima | residential | 45.53108,10.22431 |  |
| 205123097 | Via Carlo Zima | residential | 45.52928,10.22407 |  |
| 215102149 | Via Carlo Zima | residential | 45.53107,10.2244 |  |
| 59132984 | Via Cassala | secondary | 45.53668,10.20922 |  |
| 65745222 | Via Cassala | secondary | 45.53642,10.20554 |  |
| 188986044 | Via Cassala | secondary | 45.53667,10.20953 |  |
| 188986045 | Via Cassala | secondary | 45.53681,10.20938 |  |
| 205835136 | Via Cassala | secondary | 45.53621,10.20785 |  |
| 273773473 | Via Cassala | secondary_link | 45.53602,10.20762 |  |
| 650619865 | Via Cassala | secondary | 45.53654,10.20882 |  |
| 650619868 | Via Cassala | secondary_link | 45.53627,10.20787 |  |
| 1054897237 | Via Cassala | secondary | 45.53613,10.20757 |  |
| 1111121730 | Via Cassala | secondary | 45.53625,10.20794 |  |
| 1377477666 | Via Cefalonia | tertiary | 45.52806,10.20585 |  |
| 23114794 | Via Cesare Lombroso | tertiary | 45.54674,10.22543 |  |
| 28143832 | Via Cesare Lombroso | tertiary | 45.54589,10.22504 |  |
| 1208847991 | Via Cesare Lombroso | tertiary | 45.54517,10.22462 |  |
| 1208847992 | Via Cesare Lombroso | tertiary | 45.54528,10.22479 |  |
| 25566149 | Via Col di Lana | residential | 45.54771,10.21028 |  |
| 742977435 | Via Col di Lana | residential | 45.54771,10.21028 |  |
| 742977436 | Via Col di Lana | residential | 45.54781,10.2101 |  |
| 742977437 | Via Col di Lana | residential | 45.54784,10.20973 |  |
| 742977438 | Via Col di Lana | residential | 45.54781,10.20973 |  |
| 39657473 | Via Colle Fiorito | residential | 45.54471,10.23141 |  |
| 46185405 | Via Colle Fiorito | residential | 45.54475,10.23345 |  |
| 46185406 | Via Colle Fiorito | residential | 45.54431,10.2321 |  |
| 46411531 | Via Corfù | residential | 45.52863,10.2111 |  |
| 190663183 | Via Corfù | unclassified | 45.52886,10.2121 |  |
| 23204644 | Via Corsica | secondary | 45.53138,10.20822 |  |
| 23638665 | Via Corsica | secondary | 45.53177,10.20833 |  |
| 28072149 | Via Corsica | secondary | 45.5331,10.20938 |  |
| 28072154 | Via Corsica | secondary | 45.53381,10.20986 |  |
| 65745217 | Via Corsica | secondary | 45.5347,10.21114 |  |
| 65745224 | Via Corsica | secondary | 45.5347,10.2109 |  |
| 75937974 | Via Corsica | secondary | 45.53274,10.20913 |  |
| 79205423 | Via Corsica | secondary | 45.53447,10.21061 |  |
| 96481248 | Via Corsica | secondary | 45.53172,10.20844 |  |
| 96481877 | Via Corsica | secondary | 45.53258,10.209 |  |
| 96482643 | Via Corsica | secondary | 45.53135,10.20812 |  |
| 96482665 | Via Corsica | secondary | 45.53114,10.20804 |  |
| 117952986 | Via Corsica | secondary | 45.53169,10.20814 |  |
| 118339445 | Via Corsica | secondary | 45.53462,10.21077 |  |
| 131544336 | Via Corsica | secondary | 45.5317,10.20832 |  |
| 131544340 | Via Corsica | secondary | 45.53163,10.20807 |  |
| 131544341 | Via Corsica | secondary | 45.53146,10.2082 |  |
| 181677092 | Via Corsica | secondary | 45.52992,10.20719 |  |
| 181677094 | Via Corsica | secondary | 45.53447,10.21061 |  |
| 181677096 | Via Corsica | secondary | 45.53152,10.20808 |  |
| 181677099 | Via Corsica | secondary | 45.53149,10.20835 |  |
| 742965495 | Via Corsica | secondary | 45.53014,10.20739 |  |
| 742965496 | Via Corsica | secondary | 45.53056,10.20767 |  |
| 742965497 | Via Corsica | secondary | 45.52889,10.20629 |  |
| 742965498 | Via Corsica | secondary | 45.53049,10.20763 |  |
| 742965499 | Via Corsica | secondary | 45.52854,10.20606 |  |
| 899484135 | Via Corsica | secondary | 45.53464,10.2108 |  |
| 1025134588 | Via Corsica | secondary | 45.52819,10.20576 |  |
| 1026483628 | Via Corsica | secondary | 45.53161,10.20841 |  |
| 1026483629 | Via Corsica | secondary | 45.53155,10.20841 |  |
| 1495832649 | Via Corsica | secondary | 45.53123,10.20809 |  |
| 1500261238 | Via Corsica | secondary | 45.52839,10.206 |  |
| 1500261239 | Via Corsica | secondary | 45.52846,10.20598 |  |
| 46250103 | Via Cremona | unclassified | 45.52908,10.22381 |  |
| 46250104 | Via Cremona | residential | 45.52952,10.22411 |  |
| 1212063671 | Via Cremona | unclassified | 45.52919,10.22405 |  |
| 1212063672 | Via Cremona | unclassified | 45.52906,10.224 |  |
| 1212063673 | Via Cremona | unclassified | 45.52924,10.22388 |  |
| 23638728 | Via Creta | residential | 45.52851,10.21384 |  |
| 46411548 | Via Creta | unclassified | 45.52883,10.21248 |  |
| 125410319 | Via Creta | residential | 45.52883,10.21221 |  |
| 125410320 | Via Creta | residential | 45.52882,10.21227 |  |
| 125410325 | Via Creta | residential | 45.52877,10.21218 |  |
| 125410326 | Via Creta | residential | 45.5282,10.21523 |  |
| 548362357 | Via Creta | residential | 45.52872,10.2124 |  |
| 200308633 | Via Crocifissa di Rosa | tertiary | 45.54787,10.22599 |  |
| 155034785 | Via Daniele Comboni | residential | 45.53263,10.23785 |  |
| 25209745 | Via Dante Alighieri | unclassified | 45.53889,10.21829 |  |
| 50122895 | Via Dante Alighieri | residential | 45.53893,10.21815 |  |
| 119730358 | Via Dante Alighieri | residential | 45.53912,10.21668 |  |
| 226513609 | Via Dante Alighieri | unclassified | 45.53882,10.21833 |  |
| 50635130 | Via Dieci Giornate | residential | 45.53762,10.22003 | motorcar=private |
| 128044038 | Via Dieci Giornate | residential | 45.53752,10.22006 | motorcar=private |
| 181677100 | Via Dieci Giornate | residential | 45.53706,10.21998 | motorcar=private |
| 185778856 | Via Dieci Giornate | residential | 45.53756,10.22007 | motorcar=private |
| 342487194 | Via Dieci Giornate | residential | 45.53899,10.2204 | motorcar=private |
| 551443594 | Via Dieci Giornate | residential | 45.53759,10.22006 | motorcar=private |
| 586583425 | Via Dieci Giornate | residential | 45.53773,10.22014 | motorcar=private |
| 154542377 | Via Edmondo De Amicis | residential | 45.53893,10.2325 |  |
| 665362123 | Via Edmondo De Amicis | residential | 45.53802,10.23437 |  |
| 146362342 | Via Elba | residential | 45.52961,10.21174 |  |
| 45406366 | Via Elia Capriolo | residential | 45.54268,10.21365 |  |
| 56696415 | Via Elia Capriolo | residential | 45.54151,10.21937 |  |
| 583452856 | Via Elia Capriolo | residential | 45.54165,10.21867 |  |
| 1543233465 | Via Elia Capriolo | residential | 45.54314,10.21158 |  |
| 1543233467 | Via Elia Capriolo | residential | 45.54194,10.21745 |  |
| 31455341 | Via Emilia | residential | 45.52957,10.20544 |  |
| 1024655048 | Via Emilia | residential | 45.52932,10.20654 |  |
| 150831675 | Via Enrico Caviglia | unclassified | 45.53153,10.23504 |  |
| 45266155 | Via Enrico Ferri | residential | 45.52909,10.23813 |  |
| 45266159 | Via Enrico Ferri | residential | 45.5292,10.23849 |  |
| 45266161 | Via Enrico Ferri | residential | 45.52819,10.23942 |  |
| 45266163 | Via Enrico Ferri | residential | 45.52851,10.23746 |  |
| 45266435 | Via Enrico Ferri | residential | 45.5293,10.23801 |  |
| 292743551 | Via Enrico Ferri | residential | 45.52917,10.23832 |  |
| 312962698 | Via Enrico Ferri | residential | 45.52897,10.23922 |  |
| 175333911 | Via Enrico Tazzoli | residential | 45.54519,10.2288 |  |
| 23192635 | Via Eritrea | unclassified | 45.53804,10.20615 |  |
| 31542167 | Via Federico Odorici | residential | 45.54405,10.21621 |  |
| 46041178 | Via Ferruccio Lorenzini | residential | 45.53445,10.23471 |  |
| 23054552 | Via Filippo Turati | secondary | 45.53657,10.23202 |  |
| 58855633 | Via Filippo Turati | secondary | 45.53689,10.232 |  |
| 150593170 | Via Filippo Turati | secondary | 45.54289,10.23127 |  |
| 174371878 | Via Filippo Turati | secondary | 45.53743,10.23192 |  |
| 188156217 | Via Filippo Turati | secondary | 45.53643,10.23203 |  |
| 188156218 | Via Filippo Turati | secondary | 45.5363,10.23203 |  |
| 191579281 | Via Filippo Turati | secondary | 45.53657,10.23212 |  |
| 200273908 | Via Filippo Turati | secondary | 45.53913,10.23175 |  |
| 258881140 | Via Filippo Turati | secondary | 45.54323,10.2311 |  |
| 277879899 | Via Filippo Turati | secondary | 45.53701,10.23198 |  |
| 426412979 | Via Filippo Turati | secondary | 45.5406,10.23156 |  |
| 448018380 | Via Filippo Turati | secondary | 45.53636,10.23203 |  |
| 448018382 | Via Filippo Turati | secondary | 45.53678,10.23201 |  |
| 742977440 | Via Fiume | residential | 45.54794,10.21006 |  |
| 742977441 | Via Fiume | residential | 45.54785,10.20991 |  |
| 24020867 | Via Floriano Ferramola | unclassified | 45.53297,10.22082 |  |
| 58855078 | Via Floriano Ferramola | unclassified | 45.53145,10.22018 |  |
| 75661507 | Via Foro Boario | secondary | 45.52832,10.23392 |  |
| 75661511 | Via Foro Boario | secondary | 45.52841,10.23388 |  |
| 75661520 | Via Foro Boario | secondary | 45.52823,10.2341 |  |
| 23856129 | Via Francesco Carini | residential | 45.53128,10.22725 |  |
| 776009784 | Via Francesco Carini | tertiary | 45.53006,10.22706 |  |
| 776009785 | Via Francesco Carini | tertiary | 45.52956,10.22703 |  |
| 776009787 | Via Francesco Carini | tertiary | 45.52906,10.22736 |  |
| 41360970 | Via Francesco Crispi | unclassified | 45.53492,10.22502 |  |
| 41895596 | Via Francesco Crispi | unclassified | 45.53369,10.22484 |  |
| 46628239 | Via Francesco Crispi | unclassified | 45.53622,10.22519 |  |
| 56506019 | Via Francesco Crispi | unclassified | 45.5359,10.22517 | motorcar=private |
| 46625723 | Via Francesco Lana | residential | 45.54078,10.21496 |  |
| 914498786 | Via Francesco Lana | residential | 45.54092,10.21499 |  |
| 914498787 | Via Francesco Lana | residential | 45.54136,10.21508 |  |
| 23638151 | Via Fratelli Bandiera | unclassified | 45.5452,10.21493 |  |
| 31542166 | Via Fratelli Bandiera | residential | 45.54469,10.2175 |  |
| 46494057 | Via Fratelli Bronzetti | unclassified | 45.53748,10.21054 |  |
| 56696418 | Via Fratelli Bronzetti | unclassified | 45.53711,10.21355 | motorcar=private |
| 206575502 | Via Fratelli Bronzetti | unclassified | 45.53734,10.21168 | motorcar=private |
| 28146810 | Via Fratelli Folonari | unclassified | 45.53415,10.20894 |  |
| 23243445 | Via Fratelli Lechi | secondary | 45.53598,10.23216 |  |
| 54450641 | Via Fratelli Lechi | secondary | 45.53457,10.23304 |  |
| 127925800 | Via Fratelli Lechi | secondary | 45.53295,10.23392 |  |
| 150831677 | Via Fratelli Lechi | residential | 45.53464,10.23194 |  |
| 965325864 | Via Fratelli Lechi | residential | 45.53521,10.23206 |  |
| 965325865 | Via Fratelli Lechi | residential | 45.53407,10.23326 |  |
| 23972796 | Via Fratelli Lombardi | residential | 45.53742,10.22232 |  |
| 1159117632 | Via Fratelli Lombardi | residential | 45.5373,10.22292 |  |
| 25209736 | Via Fratelli Porcellaga | residential | 45.53868,10.21805 |  |
| 23204661 | Via Fratelli Ugoni | secondary | 45.54141,10.21075 |  |
| 25209778 | Via Fratelli Ugoni | secondary | 45.53503,10.21143 |  |
| 50059592 | Via Fratelli Ugoni | secondary | 45.53508,10.21122 |  |
| 96487866 | Via Fratelli Ugoni | residential | 45.53559,10.21028 |  |
| 96488350 | Via Fratelli Ugoni | residential | 45.53491,10.21033 |  |
| 117921002 | Via Fratelli Ugoni | secondary | 45.53769,10.20979 |  |
| 127119199 | Via Fratelli Ugoni | secondary | 45.53584,10.21045 |  |
| 187820504 | Via Fratelli Ugoni | secondary | 45.54041,10.21047 |  |
| 255720041 | Via Fratelli Ugoni | secondary | 45.53677,10.20964 |  |
| 899484127 | Via Fratelli Ugoni | secondary | 45.53495,10.21126 |  |
| 23410677 | Via Gabriele Camozzi | residential | 45.54312,10.20856 |  |
| 46818566 | Via Gabriele Camozzi | residential | 45.54312,10.20856 |  |
| 46818569 | Via Gabriele Camozzi | unclassified | 45.54639,10.20918 |  |
| 46818571 | Via Gabriele Camozzi | unclassified | 45.54447,10.20914 |  |
| 119584665 | Via Gabriele Camozzi | residential | 45.54637,10.20926 |  |
| 258933236 | Via Gabriele Camozzi | residential | 45.54733,10.20975 |  |
| 258977555 | Via Gabriele Camozzi | unclassified | 45.54304,10.20915 |  |
| 742977442 | Via Gabriele Camozzi | residential | 45.54771,10.21003 |  |
| 742977443 | Via Gabriele Camozzi | residential | 45.54764,10.20989 |  |
| 154542379 | Via Gabriele D'Annunzio | residential | 45.53635,10.23336 |  |
| 31358474 | Via Gabriele Rosa | residential | 45.53867,10.22375 | motorcar=private |
| 56506030 | Via Gabriele Rosa | residential | 45.5371,10.22334 |  |
| 551458869 | Via Gabriele Rosa | residential | 45.54015,10.22411 |  |
| 23204622 | Via Galileo Galilei | unclassified | 45.54514,10.22536 |  |
| 201689878 | Via Galileo Galilei | residential | 45.54609,10.2265 |  |
| 46818572 | Via Garigliano | residential | 45.54742,10.20902 |  |
| 163421259 | Via Gaspare Turbini | residential | 45.54119,10.20669 |  |
| 342487189 | Via Gasparo Da Salò | residential | 45.54055,10.22065 | motorcar=private |
| 342488009 | Via Gasparo Da Salò | residential | 45.54147,10.22072 | motorcar=private |
| 31455342 | Via Gerolamo Lamberti | residential | 45.53169,10.20748 |  |
| 28072122 | Via Gerolamo Romanino | residential | 45.5321,10.21596 |  |
| 117285545 | Via Gerolamo Romanino | residential | 45.53376,10.21661 |  |
| 117920995 | Via Gerolamo Romanino | residential | 45.53406,10.21672 |  |
| 1158654272 | Via Gerolamo Romanino | residential | 45.53302,10.21631 |  |
| 1460122634 | Via Gerolamo Romanino | residential | 45.53385,10.21665 |  |
| 40404405 | Via Gerolamo Rovetta | residential | 45.53936,10.23304 |  |
| 46250096 | Via Gerolamo Savoldo | residential | 45.52802,10.2262 |  |
| 46250373 | Via Gerolamo Savoldo | residential | 45.52851,10.22398 |  |
| 41895308 | Via Gezio Calini | residential | 45.53499,10.22719 |  |
| 23243426 | Via Gherardo Vaiarini | secondary | 45.53106,10.23536 |  |
| 76722816 | Via Gherardo Vaiarini | secondary | 45.53264,10.23421 |  |
| 150831678 | Via Gherardo Vaiarini | secondary | 45.53236,10.23451 |  |
| 188319725 | Via Gherardo Vaiarini | secondary | 45.53251,10.23422 |  |
| 31461990 | Via Giacomo Ceruti | residential | 45.53145,10.23342 |  |
| 46226544 | Via Giacomo Ceruti | residential | 45.53057,10.23353 |  |
| 46493796 | Via Giacomo Leopardi | residential | 45.54565,10.2077 |  |
| 46818570 | Via Giacomo Leopardi | residential | 45.54561,10.20762 |  |
| 448517106 | Via Giacomo Malvezzi | residential | 45.53856,10.21685 |  |
| 39657470 | Via Giacomo Pederzoli | residential | 45.54536,10.23161 |  |
| 46493543 | Via Gian Maria Mazzucchelli | residential | 45.54483,10.20545 |  |
| 46818563 | Via Gian Maria Mazzucchelli | residential | 45.54625,10.20533 |  |
| 144530904 | Via Giosuè Carducci | residential | 45.54598,10.20671 |  |
| 46185404 | Via Giovanni Battista Cavallini | residential | 45.5462,10.23192 |  |
| 164057472 | Via Giovanni Bruni | residential | 45.53128,10.22725 |  |
| 22103699 | Via Giovanni Chiassi | residential | 45.54761,10.22343 |  |
| 23089926 | Via Giovanni Chiassi | unclassified | 45.54626,10.22424 |  |
| 256742175 | Via Giovanni Chiassi | unclassified | 45.5464,10.22431 |  |
| 256742176 | Via Giovanni Chiassi | residential | 45.54679,10.22447 |  |
| 23204617 | Via Giovanni Lipella | residential | 45.54691,10.22652 |  |
| 165511140 | Via Giovanni Piamarta | residential | 45.54103,10.22811 | access=private |
| 192080664 | Via Giovanni Piamarta | residential | 45.54058,10.22805 |  |
| 192080665 | Via Giovanni Piamarta | unclassified | 45.54055,10.22806 |  |
| 551443578 | Via Giovanni Piamarta | residential | 45.53991,10.22771 |  |
| 31461984 | Via Giovanni Prati | residential | 45.53624,10.2346 |  |
| 46625735 | Via Giovita Scalvini | residential | 45.54163,10.21764 | motorcar=private |
| 31455343 | Via Girolamo Sangervasio | residential | 45.5315,10.22545 |  |
| 962672297 | Via Girolamo Sangervasio | residential | 45.53081,10.22528 |  |
| 46626339 | Via Giulio Togni | unclassified | 45.53487,10.20531 |  |
| 50635123 | Via Giulio Togni | unclassified | 45.53311,10.21237 |  |
| 75668194 | Via Giulio Togni | unclassified | 45.53335,10.20944 |  |
| 75668210 | Via Giulio Togni | unclassified | 45.53387,10.20756 |  |
| 104434017 | Via Giulio Togni | unclassified | 45.5332,10.2104 |  |
| 113738126 | Via Giulio Togni | unclassified | 45.53305,10.21085 |  |
| 116149906 | Via Giulio Togni | unclassified | 45.53313,10.21052 |  |
| 119997297 | Via Giulio Togni | unclassified | 45.53282,10.21217 |  |
| 156402621 | Via Giulio Togni | unclassified | 45.53304,10.2109 |  |
| 200746033 | Via Giulio Togni | unclassified | 45.53408,10.20718 |  |
| 200746041 | Via Giulio Togni | unclassified | 45.53427,10.20675 |  |
| 200746042 | Via Giulio Togni | unclassified | 45.53422,10.20674 |  |
| 200746043 | Via Giulio Togni | unclassified | 45.53399,10.20723 |  |
| 743228062 | Via Giulio Togni | unclassified | 45.53338,10.20977 |  |
| 743228063 | Via Giulio Togni | unclassified | 45.5334,10.20967 |  |
| 1025134582 | Via Giulio Togni | unclassified | 45.5333,10.20967 |  |
| 1338718383 | Via Giulio Togni | unclassified | 45.53278,10.21198 |  |
| 1470189223 | Via Giulio Togni | unclassified | 45.53345,10.20904 |  |
| 191947560 | Via Giuseppe Bertolotti | residential | 45.539,10.22036 |  |
| 464201260 | Via Giuseppe Bertolotti | residential | 45.53904,10.21972 |  |
| 464201261 | Via Giuseppe Bertolotti | residential | 45.53904,10.21977 |  |
| 23898677 | Via Giuseppe Camillo Martinengo Cesaresco | residential | 45.54588,10.22261 |  |
| 28210920 | Via Giuseppe Camillo Martinengo Cesaresco | residential | 45.54755,10.2234 |  |
| 258881143 | Via Giuseppe Camillo Martinengo Cesaresco | living_street | 45.54601,10.22143 | access=customers |
| 154542384 | Via Giuseppe Guerzoni | residential | 45.53695,10.23358 |  |
| 56494593 | Via Giuseppe Mazzini | unclassified | 45.53726,10.22222 |  |
| 154045309 | Via Giuseppe Mazzini | unclassified | 45.53771,10.22234 |  |
| 196538726 | Via Giuseppe Mazzini | unclassified | 45.53659,10.22205 |  |
| 586583423 | Via Giuseppe Mazzini | unclassified | 45.53775,10.22235 |  |
| 1474878017 | Via Giuseppe Mozzoni | residential | 45.53909,10.22418 |  |
| 31398903 | Via Giuseppe Parini | unclassified | 45.54438,10.20917 |  |
| 48142470 | Via Giuseppe Ragazzoni | residential | 45.53473,10.23967 |  |
| 165325494 | Via Giuseppe Verdi | residential | 45.53831,10.21837 |  |
| 23204710 | Via Goito | unclassified | 45.54773,10.21446 |  |
| 142804971 | Via Goito | residential | 45.54629,10.2159 |  |
| 142804977 | Via Goito | residential | 45.54619,10.21628 |  |
| 192080666 | Via Goito | residential | 45.54618,10.21589 |  |
| 32057310 | Via Gorizia | unclassified | 45.54679,10.21206 |  |
| 31461988 | Via Ippolito Nievo | residential | 45.5364,10.23403 |  |
| 40716557 | Via Ippolito Nievo | residential | 45.53682,10.23416 |  |
| 46411544 | Via Isole Lipari | residential | 45.53115,10.21026 |  |
| 883802569 | Via Isonzo | residential | 45.53071,10.23579 |  |
| 28146529 | Via Lattanzio Gambara | unclassified | 45.53202,10.21598 |  |
| 28146625 | Via Lattanzio Gambara | unclassified | 45.53174,10.21713 |  |
| 189677446 | Via Lattanzio Gambara | unclassified | 45.5316,10.2179 |  |
| 189677449 | Via Lattanzio Gambara | unclassified | 45.53141,10.22291 |  |
| 189677450 | Via Lattanzio Gambara | unclassified | 45.53134,10.22009 |  |
| 658135076 | Via Lattanzio Gambara | unclassified | 45.53016,10.22308 |  |
| 1212119327 | Via Lattanzio Gambara | unclassified | 45.53134,10.22299 |  |
| 31455367 | Via Laura Cereto | residential | 45.53819,10.22515 | motorcar=private |
| 31455368 | Via Laura Cereto | residential | 45.53681,10.22512 | motorcar=private |
| 46629061 | Via Laura Cereto | residential | 45.53781,10.22507 | motorcar=private |
| 46629068 | Via Laura Cereto | residential | 45.53862,10.22533 | motorcar=private |
| 310774879 | Via Laura Cereto | residential | 45.53873,10.22562 | motorcar=private |
| 701192796 | Via Laura Cereto | residential | 45.53738,10.22498 | motorcar=private |
| 701192797 | Via Laura Cereto | residential | 45.53741,10.22498 | motorcar=private |
| 23638259 | Via Leonardo da Vinci | tertiary | 45.54658,10.21352 |  |
| 23719020 | Via Leonardo da Vinci | secondary | 45.54543,10.21961 |  |
| 50122900 | Via Leonardo da Vinci | secondary | 45.54644,10.21359 |  |
| 127934509 | Via Leonardo da Vinci | secondary | 45.54626,10.21511 |  |
| 31455340 | Via Liguria | residential | 45.52904,10.20524 |  |
| 1024655049 | Via Liguria | residential | 45.53078,10.20585 |  |
| 23114798 | Via Luigi Apollonio | unclassified | 45.54695,10.2209 |  |
| 154048663 | Via Luigi Apollonio | residential | 45.54649,10.22299 |  |
| 193227560 | Via Luigi Basiletti | residential | 45.53155,10.23021 |  |
| 193227563 | Via Luigi Basiletti | residential | 45.53145,10.2298 |  |
| 46185400 | Via Luigi Beretta | residential | 45.546,10.23369 |  |
| 368540246 | Via Luigi Beretta | residential | 45.54543,10.23302 |  |
| 23243393 | Via Luigi Cadorna | secondary | 45.53077,10.23375 |  |
| 24042844 | Via Luigi Cadorna | secondary | 45.52957,10.23365 |  |
| 24042845 | Via Luigi Cadorna | secondary | 45.52943,10.23363 |  |
| 44861228 | Via Luigi Cadorna | secondary | 45.52887,10.23337 |  |
| 44861229 | Via Luigi Cadorna | secondary | 45.52938,10.23363 |  |
| 155034792 | Via Luigi Cadorna | unclassified | 45.5297,10.23384 |  |
| 255943429 | Via Luigi Cadorna | secondary | 45.53204,10.23384 |  |
| 46628233 | Via Luigi Einaudi | residential | 45.53453,10.21883 |  |
| 50635127 | Via Lupi di Toscana | secondary | 45.54645,10.21404 |  |
| 119929338 | Via Lupi di Toscana | secondary | 45.54633,10.21403 |  |
| 425102434 | Via Lupi di Toscana | secondary | 45.54591,10.21383 |  |
| 312763231 | Via Madre Teresa di Calcutta | residential | 45.54749,10.20596 |  |
| 95157210 | Via Malta | residential | 45.52956,10.21591 |  |
| 187446260 | Via Malta | tertiary | 45.52812,10.21586 |  |
| 187488437 | Via Malta | tertiary | 45.52801,10.21601 |  |
| 208924402 | Via Malta | tertiary | 45.52805,10.21568 |  |
| 965188393 | Via Malta | residential | 45.52995,10.21725 |  |
| 1500240174 | Via Malta | residential | 45.5303,10.21611 |  |
| 1501378549 | Via Malta | residential | 45.53037,10.21616 |  |
| 1502206547 | Via Malta | tertiary | 45.5281,10.21574 |  |
| 1502206549 | Via Malta | tertiary | 45.52809,10.21596 |  |
| 39794058 | Via Mantova | tertiary | 45.53534,10.23265 |  |
| 41158276 | Via Mantova | residential | 45.5303,10.23742 |  |
| 41880687 | Via Mantova | secondary | 45.53254,10.23569 |  |
| 41880688 | Via Mantova | secondary | 45.53503,10.23441 |  |
| 46041179 | Via Mantova | residential | 45.53424,10.23472 |  |
| 46041180 | Via Mantova | residential | 45.53503,10.23441 |  |
| 187646406 | Via Mantova | secondary | 45.53116,10.2369 |  |
| 187646409 | Via Mantova | secondary | 45.531,10.23696 |  |
| 187672262 | Via Mantova | secondary | 45.53101,10.23732 |  |
| 187672263 | Via Mantova | secondary | 45.5311,10.23715 |  |
| 187672265 | Via Mantova | secondary | 45.53085,10.23719 |  |
| 187995343 | Via Mantova | secondary | 45.5363,10.23213 |  |
| 191579280 | Via Mantova | secondary | 45.53625,10.23215 |  |
| 255929111 | Via Mantova | secondary | 45.53567,10.23252 |  |
| 448018383 | Via Mantova | secondary | 45.5336,10.23507 |  |
| 448018384 | Via Mantova | secondary | 45.53288,10.23556 |  |
| 965324193 | Via Mantova | secondary | 45.53269,10.23571 |  |
| 965325857 | Via Mantova | secondary | 45.53599,10.23227 |  |
| 1462528567 | Via Mantova | secondary | 45.53088,10.23702 |  |
| 1462815146 | Via Mantova | secondary | 45.53092,10.23731 |  |
| 23638116 | Via Marsala | unclassified | 45.54541,10.21597 |  |
| 23638197 | Via Marsala | unclassified | 45.54401,10.21554 |  |
| 23638199 | Via Marsala | residential | 45.54288,10.21517 |  |
| 117921004 | Via Marsala | unclassified | 45.54596,10.21617 |  |
| 127934510 | Via Marsala | unclassified | 45.54552,10.216 |  |
| 41895309 | Via Martinengo da Barco | residential | 45.53428,10.22655 | motorcar=private |
| 197100490 | Via Martino Franchi | residential | 45.54148,10.20771 |  |
| 39657472 | Via Maurizio Malvestiti | residential | 45.54536,10.23161 |  |
| 165079975 | Via Milano | unclassified | 45.542,10.21056 |  |
| 168628173 | Via Milano | secondary | 45.54204,10.21011 |  |
| 168628175 | Via Milano | secondary | 45.54186,10.21056 |  |
| 168628177 | Via Milano | secondary | 45.54198,10.21054 |  |
| 1460809856 | Via Milano | secondary | 45.54253,10.20825 |  |
| 23638112 | Via Milazzo | residential | 45.54619,10.21628 |  |
| 47647164 | Via Militare | residential | 45.5408,10.22265 |  |
| 354323517 | Via Militare | residential | 45.54074,10.22258 |  |
| 23124930 | Via Montebello | residential | 45.54571,10.20778 |  |
| 23241125 | Via Montebello | unclassified | 45.54457,10.21224 |  |
| 31358475 | Via Moretto | residential | 45.53599,10.2143 |  |
| 41895310 | Via Moretto | residential | 45.53521,10.22286 |  |
| 56494600 | Via Moretto | residential | 45.53537,10.22152 | motorcar=private |
| 144531561 | Via Moretto | residential | 45.53583,10.21612 |  |
| 144531563 | Via Moretto | residential | 45.53565,10.21761 |  |
| 583456948 | Via Moretto | residential | 45.53547,10.22047 |  |
| 668977496 | Via Moretto | residential | 45.53561,10.21864 |  |
| 1226911699 | Via Moretto | residential | 45.53494,10.22496 |  |
| 25209773 | Via Nicolò Tartaglia | secondary | 45.54354,10.2118 |  |
| 540228476 | Via Nicolò Tartaglia | secondary | 45.54176,10.2109 |  |
| 586583444 | Via Nicolò Tartaglia | secondary | 45.54636,10.21326 |  |
| 1457856700 | Via Nicolò Tartaglia | unclassified | 45.54286,10.21128 |  |
| 39794060 | Via Nicostrato Castellini | tertiary | 45.53296,10.2342 |  |
| 40438399 | Via Nicostrato Castellini | tertiary | 45.53455,10.2372 |  |
| 127925801 | Via Nicostrato Castellini | tertiary | 45.53403,10.23579 |  |
| 127925804 | Via Nicostrato Castellini | tertiary | 45.53371,10.235 |  |
| 161630897 | Via Nicostrato Castellini | tertiary | 45.53462,10.23702 |  |
| 188319726 | Via Nicostrato Castellini | tertiary | 45.53285,10.23429 |  |
| 31542164 | Via Nino Bixio | residential | 45.54337,10.21836 |  |
| 56696432 | Via Nino Bixio | residential | 45.54456,10.21754 |  |
| 58459349 | Via Nino Bixio | residential | 45.54513,10.21752 |  |
| 145229296 | Via Nisida | residential | 45.52986,10.20741 |  |
| 240380111 | Via Nisida | residential | 45.52922,10.20794 |  |
| 240380112 | Via Nisida | residential | 45.52958,10.2082 |  |
| 1500232090 | Via Nisida | residential | 45.52991,10.20722 |  |
| 1500232091 | Via Nisida | residential | 45.52978,10.20748 |  |
| 56696431 | Via Odorici | residential | 45.54485,10.21666 |  |
| 46629113 | Via Orientale | residential | 45.53721,10.23053 |  |
| 58858175 | Via Paganora | residential | 45.5373,10.22111 | access=private |
| 1392233760 | Via Paganora | residential | 45.53769,10.2214 | access=private |
| 1392233761 | Via Paganora | residential | 45.53788,10.22147 | access=private |
| 46345335 | Via Panoramica | residential | 45.54008,10.23572 |  |
| 178174859 | Via Panoramica | tertiary | 45.54181,10.23477 |  |
| 178174861 | Via Panoramica | tertiary | 45.5432,10.23752 |  |
| 178283870 | Via Panoramica | tertiary | 45.53844,10.23842 |  |
| 178283872 | Via Panoramica | tertiary | 45.54218,10.23734 |  |
| 193302563 | Via Panoramica | tertiary | 45.54004,10.23503 |  |
| 193302564 | Via Panoramica | tertiary | 45.54005,10.234 |  |
| 230275470 | Via Panoramica | residential | 45.5424,10.23277 |  |
| 421843336 | Via Panoramica | residential | 45.53986,10.23514 |  |
| 39859915 | Via Panoramica dei Ronchi | living_street | 45.5397,10.23275 |  |
| 157939134 | Via Paolo Olini | residential | 45.54567,10.23774 |  |
| 1160439272 | Via Paolo Olini | residential | 45.54497,10.23791 | access=private |
| 23972799 | Via Paolo Tosio | residential | 45.53643,10.22777 | motorcar=private |
| 56506028 | Via Paolo Tosio | unclassified | 45.53701,10.22337 |  |
| 288164050 | Via Paolo Tosio | unclassified | 45.53667,10.22513 |  |
| 288164053 | Via Paolo Tosio | unclassified | 45.53673,10.22473 |  |
| 1110041728 | Via Paolo Tosio | residential | 45.53655,10.22576 | motorcar=private |
| 1543234949 | Via Paolo Tosio | residential | 45.53642,10.22892 | motorcar=private |
| 46623309 | Via Pastrengo | tertiary | 45.54786,10.214 |  |
| 50122898 | Via Pastrengo | tertiary | 45.54655,10.21335 |  |
| 188986093 | Via Pastrengo | tertiary | 45.54725,10.21374 |  |
| 189260787 | Via Pastrengo | tertiary | 45.54783,10.21412 |  |
| 39657420 | Via Pier Fortunato Calvi | residential | 45.54574,10.22969 |  |
| 46493892 | Via Pier Maria Bagnadore | residential | 45.54224,10.207 |  |
| 48142439 | Via Pietro Boifava | residential | 45.53746,10.23402 |  |
| 46628231 | Via Pietro Bulloni | residential | 45.53467,10.22061 |  |
| 653526653 | Via Pietro Bulloni | residential | 45.53332,10.22014 |  |
| 41522175 | Via Pietro Marone | residential | 45.53243,10.23163 |  |
| 41522176 | Via Pietro Marone | residential | 45.53073,10.23179 |  |
| 46344312 | Via Pietro Nenni | unclassified | 45.52827,10.22059 |  |
| 46344313 | Via Pietro Nenni | unclassified | 45.52807,10.22062 |  |
| 1501333810 | Via Pietro Nenni | unclassified | 45.52803,10.22052 |  |
| 31455349 | Via Pietro da Cemmo | residential | 45.53901,10.20877 |  |
| 257101521 | Via Pittori Paglia | residential | 45.53102,10.23094 |  |
| 1109106098 | Via Pontida | residential | 45.53903,10.22306 |  |
| 23638081 | Via Porta Pile | residential | 45.54513,10.21752 |  |
| 46411539 | Via Privata De Vitalis | residential | 45.52836,10.21091 |  |
| 96479357 | Via Privata De Vitalis | residential | 45.52897,10.21126 |  |
| 146362325 | Via Privata De Vitalis | residential | 45.52986,10.2108 |  |
| 191929555 | Via Privata De Vitalis | residential | 45.52925,10.2101 |  |
| 191929556 | Via Privata De Vitalis | residential | 45.52858,10.2105 |  |
| 191929557 | Via Privata De Vitalis | residential | 45.52897,10.21126 |  |
| 313143842 | Via Privata De Vitalis | residential | 45.529,10.21127 |  |
| 313143843 | Via Privata De Vitalis | unclassified | 45.53049,10.21204 |  |
| 369043779 | Via Privata De Vitalis | residential | 45.5289,10.21096 |  |
| 540205831 | Via Privata De Vitalis | residential | 45.52847,10.21095 |  |
| 540205832 | Via Privata De Vitalis | residential | 45.52898,10.21063 |  |
| 665608753 | Via Privata De Vitalis | residential | 45.5285,10.21002 |  |
| 1376734699 | Via Privata De Vitalis | residential | 45.52955,10.21103 |  |
| 39793940 | Via Privata Mai | residential | 45.54161,10.23246 |  |
| 39793941 | Via Privata Mai | residential | 45.54127,10.23398 |  |
| 46411533 | Via Privata de Vitalis | residential | 45.52859,10.21045 |  |
| 23054554 | Via Pusterla | secondary | 45.54355,10.23073 |  |
| 23204667 | Via Pusterla | secondary | 45.54513,10.22332 |  |
| 50635137 | Via Pusterla | secondary | 45.54535,10.22007 |  |
| 58865260 | Via Pusterla | secondary | 45.54506,10.22457 |  |
| 58865261 | Via Pusterla | secondary | 45.54501,10.22552 |  |
| 58865262 | Via Pusterla | secondary | 45.54492,10.22549 |  |
| 76565767 | Via Pusterla | secondary | 45.54424,10.22832 |  |
| 76620074 | Via Pusterla | secondary | 45.54373,10.23026 |  |
| 188110915 | Via Pusterla | secondary | 45.5451,10.2249 |  |
| 1495494337 | Via Pusterla | secondary | 45.54531,10.22041 |  |
| 1499608660 | Via Pusterla | secondary | 45.54501,10.22471 |  |
| 1499608661 | Via Pusterla | secondary | 45.54492,10.22584 |  |
| 1499613085 | Via Pusterla | secondary | 45.54527,10.22107 |  |
| 1499632053 | Via Pusterla | secondary | 45.54533,10.22027 |  |
| 1501070902 | Via Pusterla | secondary | 45.54509,10.22472 |  |
| 23898680 | Via Quarto dei Mille | unclassified | 45.54657,10.21909 |  |
| 46627312 | Via Quattro Novembre | residential | 45.53772,10.21952 | motorcar=private |
| 50635131 | Via Quattro Novembre | residential | 45.53779,10.21904 | motorcar=private |
| 117965980 | Via Quattro Novembre | unclassified | 45.53781,10.21886 | motorcar=private |
| 310770789 | Via Quattro Novembre | residential | 45.53821,10.21744 | motorcar=private |
| 40653957 | Via Renato Fucini | residential | 45.53849,10.23467 |  |
| 40653959 | Via Renato Fucini | residential | 45.53746,10.23402 |  |
| 117921006 | Via Rodolfo Vantini | residential | 45.54003,10.20886 |  |
| 1384787904 | Via Rodolfo Vantini | unclassified | 45.5407,10.20625 |  |
| 23326994 | Via San Faustino | unclassified | 45.54524,10.22004 |  |
| 56476221 | Via San Faustino | residential | 45.54108,10.2194 | motorcar=private |
| 58865259 | Via San Faustino | residential | 45.54317,10.21995 |  |
| 136164973 | Via San Faustino | unclassified | 45.54496,10.21993 |  |
| 586583431 | Via San Faustino | residential | 45.5415,10.21942 |  |
| 586583435 | Via San Faustino | unclassified | 45.54527,10.22017 |  |
| 46345332 | Via San Fiorano | residential | 45.54047,10.23477 |  |
| 48162845 | Via San Fiorano | residential | 45.53845,10.23867 |  |
| 178283874 | Via San Fiorano | unclassified | 45.53873,10.23899 |  |
| 287775693 | Via San Fiorano | residential | 45.53996,10.23623 |  |
| 287775697 | Via San Fiorano | residential | 45.53888,10.23696 |  |
| 288235126 | Via San Fiorano | residential | 45.53834,10.23887 |  |
| 288241459 | Via San Fiorano | residential | 45.53812,10.23951 |  |
| 31455353 | Via San Francesco | residential | 45.53873,10.21323 | motorcar=private |
| 56696428 | Via San Francesco | residential | 45.53852,10.21454 | motorcar=private |
| 39704730 | Via San Gaetanino | residential | 45.54221,10.23188 |  |
| 46185397 | Via San Gaetanino | residential | 45.54272,10.23187 |  |
| 46185398 | Via San Gaetanino | residential | 45.54273,10.23212 |  |
| 149923345 | Via San Gaetanino | residential | 45.54143,10.23888 |  |
| 149923347 | Via San Gaetanino | residential | 45.5423,10.23723 |  |
| 158358689 | Via San Gaetanino | residential | 45.54271,10.23208 |  |
| 160615725 | Via San Gaetanino | residential | 45.54236,10.23166 |  |
| 164177683 | Via San Gaetanino | residential | 45.54151,10.23857 | motor_vehicle=private |
| 166465454 | Via San Gaetanino | residential | 45.54258,10.23177 |  |
| 166479370 | Via San Gaetanino | residential | 45.54316,10.23119 |  |
| 166479371 | Via San Gaetanino | residential | 45.54238,10.23165 |  |
| 178283876 | Via San Gaetanino | residential | 45.54148,10.2387 | motor_vehicle=private |
| 232481940 | Via San Gaetanino | residential | 45.54286,10.23142 |  |
| 260921626 | Via San Gaetanino | residential | 45.54303,10.2322 | access=private |
| 287775702 | Via San Gaetanino | residential | 45.54261,10.23498 | motor_vehicle=private |
| 304017742 | Via San Gaetanino | residential | 45.54197,10.23761 | motor_vehicle=private |
| 304017745 | Via San Gaetanino | residential | 45.54277,10.23294 |  |
| 304019545 | Via San Gaetanino | residential | 45.54089,10.23954 |  |
| 422855112 | Via San Gaetanino | residential | 45.54263,10.23651 |  |
| 701189765 | Via San Gaetanino | residential | 45.54141,10.2389 |  |
| 1134228658 | Via San Gaetanino | residential | 45.54231,10.23172 |  |
| 1382762763 | Via San Gaetanino | residential | 45.54137,10.239 |  |
| 1025134583 | Via San Giovanni Bosco | tertiary | 45.52839,10.2054 |  |
| 1377477673 | Via San Giovanni Bosco | tertiary | 45.52823,10.20551 |  |
| 1377477674 | Via San Giovanni Bosco | tertiary | 45.52818,10.20567 |  |
| 1377477675 | Via San Giovanni Bosco | tertiary | 45.52838,10.20535 |  |
| 1377477676 | Via San Giovanni Bosco | tertiary | 45.52808,10.20561 |  |
| 24020872 | Via San Martino della Battaglia | residential | 45.53317,10.22091 |  |
| 50635129 | Via San Martino della Battaglia | residential | 45.53351,10.22104 |  |
| 117285548 | Via San Martino della Battaglia | unclassified | 45.53429,10.22126 |  |
| 1393472224 | Via San Martino della Battaglia | unclassified | 45.53612,10.22188 |  |
| 23204632 | Via San Rocchino | tertiary | 45.5438,10.23032 |  |
| 23325996 | Via San Rocchino | tertiary | 45.54344,10.23096 |  |
| 76620075 | Via San Rocchino | tertiary | 45.54397,10.23045 |  |
| 188110917 | Via San Rocchino | tertiary | 45.54597,10.22943 |  |
| 188110923 | Via San Rocchino | tertiary | 45.54415,10.23041 |  |
| 188156221 | Via San Rocchino | tertiary | 45.5437,10.23076 |  |
| 188156222 | Via San Rocchino | tertiary | 45.54404,10.23051 |  |
| 448638114 | Via San Rocchino | tertiary | 45.54374,10.23048 |  |
| 1415677681 | Via San Rocchino | tertiary | 45.54433,10.23031 |  |
| 1415677682 | Via San Rocchino | tertiary | 45.54366,10.23078 |  |
| 46250101 | Via San Zeno | unclassified | 45.52929,10.22368 |  |
| 658135080 | Via San Zeno | unclassified | 45.52881,10.22296 |  |
| 169490221 | Via Santa Caterina | residential | 45.54337,10.21537 |  |
| 46115360 | Via Santa Francesca Saveria Cabrini | residential | 45.54797,10.22514 |  |
| 186771502 | Via Sante Marie del Mare | residential | 45.52936,10.2159 |  |
| 484495334 | Via Sante Marie del Mare | unclassified | 45.53015,10.21684 |  |
| 25179442 | Via Sardegna | residential | 45.53078,10.2108 |  |
| 51050072 | Via Sardegna | residential | 45.53115,10.20975 |  |
| 58855085 | Via Sardegna | residential | 45.53099,10.21011 |  |
| 96483923 | Via Sardegna | residential | 45.53147,10.20848 |  |
| 96483930 | Via Sardegna | residential | 45.53155,10.20846 |  |
| 46185401 | Via Sentier Morto | residential | 45.54611,10.23411 |  |
| 1054198799 | Via Sentier Morto | residential | 45.54569,10.23387 |  |
| 239662835 | Via Silvio Moretti | residential | 45.5457,10.23284 |  |
| 23243520 | Via Silvio Pellico | unclassified | 45.54538,10.2168 |  |
| 669169331 | Via Silvio Pellico | unclassified | 45.54527,10.21759 |  |
| 24020839 | Via Solferino | unclassified | 45.53274,10.21748 |  |
| 24020864 | Via Solferino | tertiary | 45.53119,10.22416 |  |
| 28072121 | Via Solferino | unclassified | 45.53081,10.22318 |  |
| 50059597 | Via Solferino | unclassified | 45.53385,10.21264 | vehicle:backward=no |
| 58855077 | Via Solferino | unclassified | 45.53197,10.22057 |  |
| 58855081 | Via Solferino | tertiary | 45.53228,10.21948 |  |
| 80831811 | Via Solferino | unclassified | 45.53199,10.22028 |  |
| 117285540 | Via Solferino | tertiary | 45.53216,10.22056 |  |
| 117285563 | Via Solferino | tertiary | 45.53182,10.22152 |  |
| 117946887 | Via Solferino | tertiary | 45.53217,10.22032 |  |
| 127119206 | Via Solferino | unclassified | 45.53335,10.21488 |  |
| 127119207 | Via Solferino | unclassified | 45.53345,10.21444 | vehicle:backward=no |
| 132370361 | Via Solferino | unclassified | 45.53331,10.21503 |  |
| 189677451 | Via Solferino | residential | 45.5311,10.22423 |  |
| 189679171 | Via Solferino | tertiary | 45.53203,10.2207 |  |
| 195187288 | Via Solferino | unclassified | 45.53322,10.21545 |  |
| 208924404 | Via Solferino | unclassified | 45.53363,10.21361 | vehicle:backward=no |
| 208924405 | Via Solferino | unclassified | 45.53372,10.21212 | vehicle:backward=no |
| 208924406 | Via Solferino | tertiary | 45.53264,10.21787 |  |
| 208924407 | Via Solferino | unclassified | 45.53302,10.21631 |  |
| 269389269 | Via Solferino | tertiary | 45.53271,10.21761 |  |
| 658700154 | Via Solferino | unclassified | 45.53328,10.21516 |  |
| 965265706 | Via Solferino | tertiary | 45.53268,10.21772 |  |
| 1158654270 | Via Solferino | unclassified | 45.53348,10.2143 | vehicle:backward=no |
| 1212119324 | Via Solferino | tertiary | 45.53148,10.22294 |  |
| 1212119326 | Via Solferino | unclassified | 45.53139,10.223 |  |
| 1212201768 | Via Solferino | unclassified | 45.53368,10.2134 | vehicle:backward=no |
| 31358410 | Via Solone Reccagni | residential | 45.53955,10.22383 | motorcar=private |
| 163421254 | Via Somalia | unclassified | 45.5376,10.20968 |  |
| 163421271 | Via Somalia | unclassified | 45.53791,10.20721 |  |
| 23762992 | Via Sostegno | unclassified | 45.53262,10.20906 |  |
| 23801464 | Via Sostegno | unclassified | 45.53155,10.21134 |  |
| 45405968 | Via Sostegno | unclassified | 45.52852,10.22386 |  |
| 484495333 | Via Sostegno | unclassified | 45.52939,10.21986 |  |
| 619352036 | Via Sostegno | unclassified | 45.53067,10.21467 |  |
| 1376734702 | Via Sostegno | unclassified | 45.53114,10.21274 |  |
| 1376734703 | Via Sostegno | unclassified | 45.53072,10.2148 |  |
| 1376734704 | Via Sostegno | unclassified | 45.53067,10.21477 |  |
| 1376734705 | Via Sostegno | unclassified | 45.53046,10.21572 |  |
| 1376734706 | Via Sostegno | unclassified | 45.5303,10.21618 |  |
| 1376734707 | Via Sostegno | unclassified | 45.53036,10.2162 |  |
| 1376734709 | Via Sostegno | unclassified | 45.53096,10.21368 |  |
| 1501331435 | Via Sostegno | unclassified | 45.53122,10.21259 |  |
| 1501378143 | Via Sostegno | unclassified | 45.53269,10.20911 |  |
| 1501378144 | Via Sostegno | unclassified | 45.53263,10.20915 |  |
| 23243469 | Via Spalto San Marco | secondary | 45.53249,10.22996 |  |
| 23801441 | Via Spalto San Marco | tertiary | 45.53244,10.22956 |  |
| 28072066 | Via Spalto San Marco | secondary | 45.53254,10.22933 |  |
| 41161640 | Via Spalto San Marco | residential | 45.53259,10.22963 |  |
| 46629333 | Via Spalto San Marco | unclassified | 45.53312,10.22306 |  |
| 59875171 | Via Spalto San Marco | residential | 45.53453,10.23064 |  |
| 59875172 | Via Spalto San Marco | unclassified | 45.53329,10.23182 |  |
| 59875184 | Via Spalto San Marco | residential | 45.5326,10.22952 |  |
| 61111147 | Via Spalto San Marco | residential | 45.53607,10.2312 |  |
| 76722402 | Via Spalto San Marco | unclassified | 45.53338,10.23201 |  |
| 164473203 | Via Spalto San Marco | secondary_link | 45.53242,10.23024 |  |
| 190663187 | Via Spalto San Marco | secondary | 45.53247,10.23031 |  |
| 196322873 | Via Spalto San Marco | secondary | 45.53273,10.2267 |  |
| 471839506 | Via Spalto San Marco | residential | 45.536,10.23102 |  |
| 719322003 | Via Spalto San Marco | secondary | 45.53252,10.2296 |  |
| 917137539 | Via Spalto San Marco | secondary | 45.5331,10.22359 |  |
| 426420265 | Via Tagliamento | residential | 45.53071,10.23901 |  |
| 39793938 | Via Teresio Olivelli | residential | 45.54091,10.23356 |  |
| 39793939 | Via Teresio Olivelli | residential | 45.54058,10.23313 |  |
| 46431941 | Via Toscana | residential | 45.53242,10.20524 |  |
| 117965991 | Via Trento | secondary | 45.5464,10.22042 |  |
| 189891759 | Via Trento | secondary | 45.54764,10.22089 |  |
| 23763073 | Via Trieste | residential | 45.53744,10.22454 |  |
| 31358405 | Via Trieste | residential | 45.53789,10.22161 | access=private; motorcar=private |
| 46629065 | Via Trieste | residential | 45.53677,10.22988 |  |
| 58855634 | Via Trieste | residential | 45.53641,10.23106 |  |
| 246379823 | Via Trieste | residential | 45.53806,10.22027 | motorcar=private |
| 246379824 | Via Trieste | residential | 45.53799,10.22092 | access=private |
| 833508432 | Via Trieste | residential | 45.53713,10.22807 |  |
| 995315072 | Via Trieste | residential | 45.53805,10.22031 | motorcar=private |
| 23462169 | Via Ugo Foscolo | unclassified | 45.54782,10.21253 |  |
| 189260789 | Via Ugo Foscolo | residential | 45.54676,10.21788 |  |
| 551326359 | Via Ugo Foscolo | residential | 45.54634,10.2206 |  |
| 1390071881 | Via Ugo Foscolo | unclassified | 45.54759,10.21378 |  |
| 31461994 | Via Ugo La Malfa | residential | 45.52807,10.22056 |  |
| 46411529 | Via Ugo La Malfa | unclassified | 45.52893,10.21729 |  |
| 1500173383 | Via Ugo La Malfa | residential | 45.52808,10.22036 |  |
| 1500173384 | Via Ugo La Malfa | residential | 45.52816,10.22036 |  |
| 1500173385 | Via Ugo La Malfa | residential | 45.5282,10.22013 |  |
| 46185416 | Via Val di Ledro | residential | 45.54767,10.23184 |  |
| 56476217 | Via Valerio Paitone | residential | 45.54225,10.21887 |  |
| 342480039 | Via Valerio Paitone | residential | 45.54161,10.21864 | motorcar=private |
| 583455101 | Via Valerio Paitone | residential | 45.54128,10.21848 | motorcar=private |
| 50635121 | Via Venti Settembre | secondary | 45.53404,10.21569 |  |
| 117920992 | Via Venti Settembre | secondary | 45.53355,10.21808 |  |
| 117920997 | Via Venti Settembre | secondary | 45.53364,10.21772 |  |
| 178322561 | Via Venti Settembre | secondary | 45.53299,10.22093 |  |
| 178322562 | Via Venti Settembre | secondary | 45.53349,10.21838 |  |
| 178322565 | Via Venti Settembre | secondary | 45.53351,10.21826 |  |
| 292109679 | Via Venti Settembre | secondary | 45.53442,10.2137 |  |
| 693359394 | Via Venti Settembre | secondary | 45.53474,10.21206 |  |
| 693359395 | Via Venti Settembre | secondary | 45.5347,10.21176 |  |
| 899484134 | Via Venti Settembre | secondary | 45.53472,10.21205 |  |
| 23801445 | Via Venticinque Aprile | secondary | 45.53172,10.22824 |  |
| 28072046 | Via Venticinque Aprile | secondary | 45.53208,10.22648 |  |
| 28146399 | Via Venticinque Aprile | secondary | 45.53171,10.22791 |  |
| 61111140 | Via Venticinque Aprile | secondary | 45.53232,10.2302 |  |
| 190289797 | Via Venticinque Aprile | secondary | 45.53256,10.23288 |  |
| 190663180 | Via Venticinque Aprile | secondary | 45.53249,10.23162 |  |
| 255943427 | Via Venticinque Aprile | secondary | 45.53259,10.23372 |  |
| 255943428 | Via Venticinque Aprile | secondary | 45.53265,10.23346 |  |
| 962671829 | Via Venticinque Aprile | secondary | 45.53251,10.22343 |  |
| 46625729 | Via Ventiquattro Maggio | residential | 45.53945,10.21924 | motor_vehicle=private |
| 1458522796 | Via Ventiquattro Maggio | residential | 45.53945,10.21924 | motor_vehicle=private |
| 46656891 | Via Ventura Fenarolo | residential | 45.54246,10.21862 |  |
| 480811702 | Via Ventura Fenarolo | residential | 45.54263,10.21871 |  |
| 480811703 | Via Ventura Fenarolo | residential | 45.54261,10.21869 |  |
| 776009770 | Via Verona | residential | 45.52991,10.22731 |  |
| 776009775 | Via Verona | residential | 45.53,10.22521 |  |
| 31455369 | Via Veronica Gambara | residential | 45.5371,10.22716 | motorcar=private |
| 902466074 | Via Veronica Gambara | residential | 45.53864,10.22748 | motorcar=private |
| 902466075 | Via Veronica Gambara | residential | 45.53904,10.22752 | motorcar=private |
| 1110041729 | Via Veronica Gambara | residential | 45.53689,10.22712 | motorcar=private |
| 1110041731 | Via Veronica Gambara | residential | 45.53814,10.22738 | motorcar=private |
| 1173731300 | Via Veronica Gambara | residential | 45.53806,10.22736 | motorcar=private |
| 24020827 | Via Vincenzo Foppa | unclassified | 45.53358,10.21341 |  |
| 50059598 | Via Vincenzo Foppa | unclassified | 45.53429,10.2137 |  |
| 61111139 | Via Vincenzo Foppa | unclassified | 45.53463,10.21381 |  |
| 1285255195 | Via Vincenzo Foppa | unclassified | 45.53367,10.21345 |  |
| 46818567 | Via Vittorio Alfieri | residential | 45.5439,10.2119 |  |
| 28072085 | Via Vittorio Emanuele Secondo | secondary | 45.53405,10.21856 |  |
| 50122896 | Via Vittorio Emanuele Secondo | secondary | 45.53523,10.21238 |  |
| 136164974 | Via Vittorio Emanuele Secondo | secondary | 45.53456,10.21589 |  |
| 154054695 | Via Vittorio Emanuele Secondo | secondary | 45.53415,10.21804 |  |
| 193329723 | Via Vittorio Emanuele Secondo | unclassified | 45.53422,10.21576 |  |
| 292109675 | Via Vittorio Emanuele Secondo | secondary | 45.53477,10.21477 |  |
| 292109676 | Via Vittorio Emanuele Secondo | residential | 45.53449,10.21455 |  |
| 292109677 | Via Vittorio Emanuele Secondo | secondary | 45.53478,10.21473 |  |
| 656360022 | Via Vittorio Emanuele Secondo | unclassified | 45.53346,10.22235 |  |
| 719322002 | Via Vittorio Emanuele Secondo | secondary | 45.53331,10.22241 |  |
| 899484140 | Via Vittorio Emanuele Secondo | secondary | 45.53532,10.21211 |  |
| 1212063670 | Via Vittorio Emanuele Secondo | secondary | 45.53417,10.21796 |  |
| 1393121024 | Via Vittorio Emanuele Secondo | secondary | 45.53427,10.21742 |  |
| 1460122624 | Via Vittorio Emanuele Secondo | secondary | 45.53495,10.21386 |  |
| 1460122625 | Via Vittorio Emanuele Secondo | secondary | 45.53491,10.21402 |  |
| 28210964 | Via Volturno | tertiary | 45.54687,10.2115 |  |
| 127934512 | Via Volturno | tertiary | 45.5475,10.20906 |  |
| 351520261 | Via Volturno | tertiary | 45.54769,10.20833 |  |
| 23204694 | Via Zara | tertiary | 45.53168,10.20794 |  |
| 46431943 | Via Zara | unclassified | 45.53217,10.20631 |  |
| 96480818 | Via Zara | tertiary | 45.5316,10.20796 |  |
| 96481624 | Via Zara | tertiary | 45.5318,10.20742 |  |
| 1324644974 | Via Zara | tertiary | 45.53235,10.2054 |  |
| 1324644975 | Via Zara | tertiary | 45.53223,10.20611 |  |
| 1324644976 | Via Zara | tertiary | 45.53228,10.20591 |  |
| 50122897 | Via dei Mille | secondary | 45.54128,10.21173 |  |
| 61111151 | Via dei Mille | secondary | 45.53679,10.21073 |  |
| 255720042 | Via dei Mille | residential | 45.54037,10.21071 |  |
| 426499228 | Via dei Mille | secondary | 45.54159,10.21182 |  |
| 701192794 | Via dei Mille | residential | 45.53589,10.21076 |  |
| 31358456 | Via dei Musei | residential | 45.53938,10.228 | motorcar=private |
| 46629066 | Via dei Musei | residential | 45.53895,10.23018 |  |
| 46629071 | Via dei Musei | residential | 45.53932,10.22827 | motorcar=private |
| 214392498 | Via dei Musei | residential | 45.5399,10.22186 | motorcar=private |
| 214392499 | Via dei Musei | residential | 45.53982,10.22239 | motorcar=private |
| 264473979 | Via dei Musei | residential | 45.53978,10.22285 |  |
| 264473980 | Via dei Musei | residential | 45.53978,10.22282 |  |
| 551443580 | Via dei Musei | residential | 45.53946,10.22579 | motorcar=private |
| 551458870 | Via dei Musei | residential | 45.53955,10.22471 | motorcar=private |
| 551458871 | Via dei Musei | residential | 45.53946,10.22656 | motorcar=private |
| 1490667704 | Via dei Musei | residential | 45.53946,10.2256 | motorcar=private |
| 1543174695 | Via dei Musei | residential | 45.53916,10.22917 | motorcar=private |
| 31358430 | Via del Castello | residential | 45.54153,10.22464 |  |
| 31358434 | Via del Castello | unclassified | 45.54467,10.22023 |  |
| 56696416 | Via del Castello | residential | 45.54108,10.22223 |  |
| 56696430 | Via del Castello | residential | 45.54246,10.22902 |  |
| 116534517 | Via del Castello | residential | 45.54146,10.2271 |  |
| 239291047 | Via del Castello | residential | 45.54438,10.22167 |  |
| 239291048 | Via del Castello | unclassified | 45.54464,10.22027 |  |
| 265930344 | Via del Castello | residential | 45.54445,10.22135 |  |
| 324882100 | Via del Castello | residential | 45.54397,10.22367 |  |
| 324882101 | Via del Castello | residential | 45.54104,10.22493 |  |
| 362056210 | Via del Castello | residential | 45.54045,10.23085 |  |
| 362056212 | Via del Castello | residential | 45.54208,10.23058 |  |
| 720504672 | Via del Castello | residential | 45.54122,10.22219 |  |
| 995572806 | Via del Castello | residential | 45.54154,10.22447 |  |
| 995572807 | Via del Castello | residential | 45.54109,10.22607 |  |
| 995572813 | Via del Castello | residential | 45.54245,10.2307 |  |
| 995572814 | Via del Castello | residential | 45.54248,10.23016 |  |
| 1226241963 | Via del Castello | unclassified | 45.54115,10.22583 |  |
| 1226241964 | Via del Castello | unclassified | 45.54104,10.22576 |  |
| 39657471 | Via del Goletto | residential | 45.5465,10.23007 |  |
| 46185417 | Via del Goletto | residential | 45.54674,10.23294 |  |
| 142304347 | Via del Goletto | residential | 45.5475,10.23679 |  |
| 158353744 | Via del Goletto | residential | 45.54735,10.23688 |  |
| 158365687 | Via del Goletto | residential | 45.54676,10.23202 |  |
| 191058803 | Via del Goletto | residential | 45.54667,10.2325 |  |
| 288067516 | Via del Goletto | residential | 45.54741,10.23671 |  |
| 368540252 | Via del Goletto | residential | 45.54666,10.23135 |  |
| 368540253 | Via del Goletto | residential | 45.54737,10.23584 |  |
| 389506811 | Via del Goletto | residential | 45.54735,10.23695 |  |
| 1054193023 | Via del Goletto | residential | 45.54674,10.23203 |  |
| 1054205250 | Via del Goletto | residential | 45.54676,10.23202 |  |
| 1415677679 | Via del Goletto | residential | 45.5474,10.23679 |  |
| 1415677680 | Via del Goletto | residential | 45.54681,10.23247 |  |
| 155034810 | Via del Naviglio Grande | unclassified | 45.53267,10.23762 |  |
| 23052479 | Via del Sebino | residential | 45.5474,10.20826 |  |
| 30972534 | Via del Sebino | residential | 45.54424,10.20688 |  |
| 127934513 | Via del Sebino | residential | 45.54586,10.20764 |  |
| 24020818 | Via della Pace | residential | 45.53915,10.21553 | motorcar=private |
| 168430460 | Via della Posta | residential | 45.53904,10.21972 | motor_vehicle=private |
| 31542152 | Via della Rocca | residential | 45.54402,10.22242 |  |
| 995467346 | Via della Rocca | residential | 45.54457,10.2202 |  |
| 31542161 | Via delle Battaglie | residential | 45.54343,10.21741 |  |
| 31542169 | Via delle Battaglie | residential | 45.54407,10.21825 |  |
| 56696427 | Via delle Battaglie | residential | 45.54227,10.21671 |  |
| 342482723 | Via delle Battaglie | residential | 45.54175,10.21639 | motorcar=private |
| 1458173342 | Via delle Battaglie | residential | 45.5421,10.21661 |  |
| 1458173343 | Via delle Battaglie | residential | 45.54305,10.21717 |  |
| 1458173345 | Via delle Battaglie | residential | 45.54492,10.21875 |  |
| 31455374 | Via delle Grazie | residential | 45.54429,10.21443 |  |
| 47801415 | Via delle Grazie | residential | 45.54176,10.21321 |  |
| 47801417 | Via delle Grazie | residential | 45.54368,10.21413 |  |
| 24956276 | Viale Duca d'Aosta | secondary | 45.53091,10.23396 |  |
| 80305860 | Viale Duca d'Aosta | secondary | 45.53098,10.23679 |  |
| 187646407 | Viale Duca d'Aosta | secondary | 45.53105,10.2365 |  |
| 187672259 | Viale Duca d'Aosta | secondary | 45.531,10.23627 |  |
| 206138701 | Viale Duca d'Aosta | secondary | 45.53098,10.23577 |  |
| 46046638 | Viale Duca degli Abruzzi | residential | 45.5285,10.23264 |  |
| 46046652 | Viale Duca degli Abruzzi | residential | 45.52927,10.23096 |  |
| 46046660 | Viale Duca degli Abruzzi | residential | 45.5286,10.23085 |  |
| 75661510 | Viale Duca degli Abruzzi | secondary | 45.5283,10.233 |  |
| 75661533 | Viale Duca degli Abruzzi | secondary | 45.52853,10.23327 |  |
| 117938613 | Viale Duca degli Abruzzi | secondary | 45.52884,10.23332 |  |
| 117946884 | Viale Duca degli Abruzzi | secondary | 45.52888,10.23354 |  |
| 117946890 | Viale Duca degli Abruzzi | secondary | 45.52877,10.23367 |  |
| 155034790 | Viale Duca degli Abruzzi | secondary | 45.52865,10.23361 |  |
| 187841495 | Viale Duca degli Abruzzi | secondary | 45.52868,10.2333 |  |
| 187841502 | Viale Duca degli Abruzzi | secondary | 45.52808,10.23291 |  |
| 187856754 | Viale Duca degli Abruzzi | secondary | 45.52861,10.23347 |  |
| 191154168 | Viale Duca degli Abruzzi | residential | 45.52933,10.23045 |  |
| 1025861418 | Viale Duca degli Abruzzi | residential | 45.52941,10.23098 |  |
| 1460122636 | Viale Duca degli Abruzzi | secondary | 45.52861,10.23352 |  |
| 23241129 | Viale Italia | residential | 45.54111,10.20938 |  |
| 25363435 | Viale Italia | unclassified | 45.53608,10.20771 |  |
| 163421263 | Viale Italia | residential | 45.53898,10.20866 |  |
| 163421265 | Viale Italia | unclassified | 45.53769,10.20824 |  |
| 192080667 | Viale Italia | unclassified | 45.5371,10.20803 |  |
| 200746038 | Viale Italia | unclassified | 45.53438,10.20705 |  |
| 200746039 | Viale Italia | unclassified | 45.53438,10.20711 |  |
| 1054897235 | Viale Italia | unclassified | 45.53615,10.20765 |  |
| 1054897236 | Viale Italia | unclassified | 45.53462,10.20716 |  |
| 23479713 | Viale Rebuffone | residential | 45.53522,10.23779 |  |
| 48142441 | Viale Rebuffone | residential | 45.53472,10.23894 |  |
| 58855635 | Viale Venezia | tertiary | 45.53608,10.23241 |  |
| 76714546 | Viale Venezia | tertiary | 45.53542,10.23515 |  |
| 76714549 | Viale Venezia | tertiary | 45.53468,10.23716 |  |
| 76714551 | Viale Venezia | tertiary | 45.53403,10.23897 |  |
| 128044041 | Viale Venezia | tertiary | 45.53617,10.23306 |  |
| 187995344 | Viale Venezia | tertiary | 45.53626,10.23204 |  |
| 191117527 | Viale Venezia | tertiary | 45.53392,10.23927 |  |
| 191117528 | Viale Venezia | tertiary | 45.53417,10.23858 |  |
| 191579282 | Viale Venezia | tertiary | 45.53608,10.23325 |  |
| 191579283 | Viale Venezia | tertiary | 45.53624,10.23227 |  |
| 196319438 | Viale Venezia | tertiary | 45.53378,10.23969 |  |
| 376403535 | Viale Venezia | tertiary | 45.5357,10.23439 |  |
| 669774700 | Viale Venezia | tertiary | 45.5361,10.23221 |  |
| 46041175 | Viale del Piave | residential | 45.53081,10.23829 |  |
| 80305861 | Viale del Piave | secondary | 45.53096,10.23787 |  |
| 186346098 | Viale del Piave | secondary | 45.53103,10.23756 |  |
| 187646408 | Viale del Piave | secondary | 45.53095,10.23745 |  |
| 187672260 | Viale del Piave | secondary | 45.53096,10.2377 |  |
| 426432071 | Viale del Piave | secondary | 45.53093,10.23836 |  |
| 31358446 | Viale della Stazione | residential | 45.53348,10.21214 |  |
| 31358448 | Viale della Stazione | unclassified | 45.53282,10.21383 |  |
| 50059591 | Viale della Stazione | unclassified | 45.53432,10.21166 |  |
| 50059594 | Viale della Stazione | unclassified | 45.53451,10.21162 |  |
| 50059596 | Viale della Stazione | unclassified | 45.53365,10.21204 |  |
| 80717928 | Viale della Stazione | residential | 45.53307,10.21319 |  |
| 113738121 | Viale della Stazione | residential | 45.53343,10.21217 |  |
| 119730356 | Viale della Stazione | unclassified | 45.53311,10.21254 |  |
| 119741743 | Viale della Stazione | residential | 45.53325,10.21228 |  |
| 122024760 | Viale della Stazione | unclassified | 45.533,10.21304 |  |
| 208924410 | Viale della Stazione | unclassified | 45.53378,10.21196 |  |
| 693359393 | Viale della Stazione | unclassified | 45.53458,10.21147 |  |
| 899484130 | Viale della Stazione | unclassified | 45.53406,10.21179 |  |
| 899484131 | Viale della Stazione | unclassified | 45.53451,10.21151 |  |
| 1285255197 | Viale della Stazione | unclassified | 45.53355,10.2121 |  |
| 1338718382 | Viale della Stazione | residential | 45.53315,10.21239 |  |
| 1460284155 | Viale della Stazione | unclassified | 45.53297,10.21315 |  |
| 46629060 | Vicolo Candia | residential | 45.53755,10.22857 | motorcar=private |
| 46629064 | Vicolo Candia | residential | 45.53731,10.22808 | motorcar=private |
| 46623955 | Vicolo Concavo | residential | 45.54262,10.21948 |  |
| 165511165 | Vicolo Deserto | residential | 45.53986,10.22722 |  |
| 46623957 | Vicolo Diagonale | residential | 45.54435,10.21793 |  |
| 46629070 | Vicolo Lungo | residential | 45.539,10.22644 |  |
| 46656960 | Vicolo Manzone | residential | 45.54323,10.21973 |  |
| 590144806 | Vicolo Nottole | residential | 45.53768,10.21579 |  |
| 46627302 | Vicolo Ombra | residential | 45.53707,10.21731 | motorcar=private |
| 46629336 | Vicolo Ortaglia | residential | 45.53592,10.23078 |  |
| 46627306 | Vicolo Rizzardo | residential | 45.53906,10.21775 | motorcar=private |
| 46629057 | Vicolo San Clemente | residential | 45.53883,10.22719 | motorcar=private |
| 660807846 | Vicolo San Clemente | residential | 45.53793,10.22614 | motorcar=private |
| 865617550 | Vicolo San Clemente | residential | 45.53764,10.226 |  |
| 865617551 | Vicolo San Clemente | residential | 45.53757,10.22559 |  |
| 865617552 | Vicolo San Clemente | residential | 45.53757,10.22561 |  |
| 1147093226 | Vicolo San Clemente | residential | 45.53755,10.22571 |  |
| 31542172 | Vicolo San Faustino | residential | 45.54268,10.21899 |  |
| 293798070 | Vicolo San Faustino | residential | 45.54322,10.21972 |  |
| 679601030 | Vicolo San Faustino | residential | 45.54323,10.21973 |  |
| 343215417 | Vicolo San Giorgio | residential | 45.54167,10.22119 |  |
| 660170590 | Vicolo San Marco | residential | 45.53832,10.22449 |  |
| 46629067 | Vicolo San Paolo | residential | 45.53873,10.22846 | motorcar=private |
| 226513610 | Vicolo San Pietro Martire | residential | 45.53915,10.21668 |  |
| 46629234 | Vicolo San Siro | residential | 45.53672,10.22902 | motorcar=private |
| 328659267 | Vicolo San Zanino | residential | 45.53995,10.22458 |  |
| 46629072 | Vicolo Settentrionale | residential | 45.53866,10.22974 | motorcar=private |
| 46629073 | Vicolo Settentrionale | residential | 45.53875,10.2291 | motorcar=private |
| 46629074 | Vicolo Settentrionale | residential | 45.53875,10.2291 | motorcar=private |
| 46627309 | Vicolo Solitario | residential | 45.537,10.21502 | motorcar=private |
| 46623954 | Vicolo Urgnani | residential | 45.54357,10.21968 |  |
| 46627304 | Vicolo dei Mille Fiori | residential | 45.53992,10.21732 | motorcar=private |
| 669140925 | Vicolo dei Mille Fiori | residential | 45.53992,10.21746 | motorcar=private |
| 669140926 | Vicolo dei Mille Fiori | residential | 45.53995,10.21788 | motorcar=private |
| 310773896 | Vicolo del Carro | residential | 45.53707,10.21731 | motorcar=private |
| 165511174 | Vicolo del Fontanone | residential | 45.53963,10.22637 |  |
| 306323803 | Vicolo del Fontanone | residential | 45.53967,10.2271 |  |
| 306323806 | Vicolo del Fontanone | residential | 45.53944,10.22709 |  |
| 47801421 | Vicolo del Laghetto | residential | 45.54155,10.2137 | motorcar=private |
| 46625722 | Vicolo del Moro | residential | 45.54106,10.21368 | motorcar=private |
| 31456202 | Vicolo del Pero | residential | 45.5384,10.2131 | motorcar=private |
| 677099383 | Vicolo del Pero | residential | 45.53855,10.21206 | motorcar=private |
| 677099384 | Vicolo del Pero | residential | 45.53854,10.21212 | motorcar=private |
| 583457282 | Vicolo del Prezzemolo | residential | 45.53531,10.22228 | access=private |
| 154752101 | Vicolo dell'Anguilla | residential | 45.54378,10.21927 |  |
| 293798231 | Vicolo dell'Anguilla | residential | 45.54309,10.21812 |  |
| 706566719 | Vicolo dell'Anguilla | residential | 45.54367,10.2187 |  |
| 46629235 | Vicolo dell'Arciprete | residential | 45.53661,10.22849 | motorcar=private |
| 46629233 | Vicolo dell'Aria | residential | 45.53644,10.22936 | motorcar=private |
| 421520517 | Vicolo dell'Inganno | residential | 45.53947,10.21314 |  |
| 677099385 | Vicolo dell'Inganno | residential | 45.53965,10.21321 |  |
| 677099386 | Vicolo dell'Inganno | residential | 45.5396,10.21319 |  |
| 31456195 | Vicolo dell'Ombra | residential | 45.5372,10.21693 | motorcar=private |
| 583453510 | Vicolo della Costanza | residential | 45.53843,10.2179 |  |
| 31455357 | Vicolo della Quiete | residential | 45.53733,10.2136 | motorcar=private |
| 1456925486 | Vicolo della Quiete | residential | 45.53711,10.21355 | motorcar=private |
| 46627308 | Vicolo della Speranza | residential | 45.53658,10.21507 | motorcar=private |
| 46626691 | Vicolo della Stazione | unclassified | 45.53408,10.2107 |  |
| 46626692 | Vicolo della Stazione | unclassified | 45.53408,10.2107 |  |
| 1540088145 | Vicolo della Stazione | unclassified | 45.53364,10.21187 |  |
| 46627314 | Vicolo delle Botti | residential | 45.53695,10.21835 | motorcar=private |
| 46627310 | Vicolo delle Cossere | residential | 45.53985,10.21683 | motorcar=private |
| 77341437 | Vicolo delle Dimesse | residential | 45.54017,10.21303 |  |
| 46625724 | Vicolo delle Due Torri | residential | 45.54107,10.21587 | motorcar=private |
| 46629059 | Vicolo delle Galline | residential | 45.53832,10.22851 | motorcar=private |
| 46628229 | Vicolo delle Lucertole | unclassified | 45.53522,10.2178 |  |
| 31455358 | Vicolo delle Stelle | residential | 45.5372,10.21454 | motorcar=private |
| 1456925487 | Vicolo delle Stelle | residential | 45.53733,10.2136 | motorcar=private |
| 77341436 | Vicolo delle Vidazze | residential | 45.54074,10.21466 |  |
| 914498784 | Vicolo delle Vidazze | residential | 45.54061,10.21461 |  |
| 914498785 | Vicolo delle Vidazze | residential | 45.53937,10.21412 |  |
| 46185414 | Villaggio Carlo Poma | residential | 45.54721,10.23134 |  |
| 658135077 | via Lattanzio Gambara | unclassified | 45.5315,10.21769 |  |
