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
