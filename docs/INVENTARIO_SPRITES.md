# Inventario de sprites (172 fotogramas)
Formato original: PNG sueltos con fondo OPACO (blanco en Goku, morado 104,60,104 en Saibaman), todos mirando a la derecha.
Procesado: transparencia por flood-fill desde el borde, recorte al contenido, ancla automática (ver tools/process_sprites.py).
Los números son los del archivo original. (?) = identificación por contenido visual, sin confirmar.

## goku_base (71) — huecos: 01,02,04,09,10,18,20,24,35,39,46,48,49,54,55,59,64,65,68,71,72,74-76,78,86,87,89,90,97
idle 11,12 · mov/carrera 14,16,45 · puñetazos 25,26,28,32,33,34,50,60 · patadas 15,29,30,31 · golpe aéreo 21 · giro 22,94 · salto 19,40 · agachado 23,27,44,95
guardia 36,37,38 · daño(?) 41,42,43 (+13,84 ropa rota) · derribo 47 · carga Ki (aura) 56,57,58 · Kamehameha: carga 66,70,80-83, disparo 69,77,85, haz 67,73
Genkidama(?) 91,92,93,88 · proyectil amarillo 51,52,53,61,62,63 · estelas 03,05,06,07,08,17 · transformación 96,98,99(pelo blanco),100,101

## goku_ssj1 (55, completo) — equivale 1:1 al base con desfase (base 25..34 = ssj 10..19, base 36..47 = ssj 24..33)
idle 01,02 · mov 04,05,06 · puñetazos 10,11,13,19,34,35 · patadas 14,15,16 · rodilla 12 · salto 20 · daño(?) 28,29,30 · derribo 33 · carga (aura) 07,08,09
Ki Blast 39,41 · Kamehameha: carga 40,45-49, disparo 51,52, haz 42(inicio) 43,54(cuerpo) 44(cabeza) 53(cola) 55(impacto) · proyectil 36,37,38

## saibaman (46, completo, sin huecos)
idle 1,5,6,20 · mov 3,4,18 · ataque 9,10,14,16,17,23,26,27 · ataque con estela 37-40 · salto 34,35,41 · correr 42,43,44 · daño(?) 11,22
derribo 19,25 · muerte 24 + explosión 46,45 · carga Ki (aura) 30,31,32 · proyectil 28,29 · rayo 36 · estelas 7,8

## kidbuu (80 originales + 3 derivados, huecos de numeración: 1,2,6,7,17,18,20,21,26,32-34,44,46,47,55,59,65,66,68,...)
idle 8,35 · guardia 9,10,38,72,74 · caminar 12,13 · correr 40,13 · salto 30 (caída 31) · puñetazos 22,23,36,93,117,118,120 · rodillazo/patada 24,25,28,29,27 · patada voladora 70 · patada rasante 69
daño 39,41,42,43,115 · derribo 45 · carga de Ki (aura) 48,49,50 · pose de provocación 52,53,54 · brazo elástico 56,57,58,60,61-64,96 · ataque rodante 84-89 · emerger del suelo 76-79
Ki: 103,105,106 (preparación), proyectil 95, rayo fino 94,97, rayo grande 99 (derivados 901 inicio, 902 cuerpo, 903 cabeza), explosiones 108,112 · teletransporte (estelas) 3,4,5,16 · estelas horizontales 14,15

## Derivados (generados por tools/process_sprites.py)
goku_base 901-903 = Kamehameha troceado (inicio/cuerpo/cabeza) · kidbuu 901-903 = rayo grande troceado.

## vegeta (55 + 3 derivados) · vegeta_blue (99 + 3 derivados) · bills (77)
Fondos originales: vegeta azul-gris (69,123,157) · vegeta_blue lila (143,149,226) · bills blanco.
vegeta: idle 8,9,10 · caminar 12 · dash 13 · salto 17,18 · puñetazos 15,16 · patadas 19-24 · patada en carrera 23 · daño 34,35,37 · derribo 42 · guardia 11,58 · carga de Ki (aura) 3,4,5 · poses de Ki 48-50,57-60,87-89 · bola amarilla 53,54,62,63,65,67,70,71,74 · Galick Gun 46 (derivados 901 inicio, 902 cuerpo, 903 cabeza) y 84 · Big Bang 83
vegeta_blue: transformación 1-9 · idle 10-14 · caminar 17 · dash 20,31 · estelas 21,22 · salto 39,47 · golpes 23-30,33-37 · patadas 41-43,48 · daño 49-52,55 · derribo 46,58 · guardia 44,53,54 · cargas con aura 60,61,81-84 · Galick 76-78 · Final Flash 85-87 y 86 (derivados 901-903) · bolas amarillas 63,64,66 · esferas azules 69-71 · esferas doradas 97-100
bills: idle 3,4,5,8 · meditación 10 · salto 18,111 · estelas de teletransporte 20-23, 28,29 · dash 25,26 · golpes 36-44,47-53 · tajo morado 55 · daño 11,16,50,79 · derribo 67 · guardia 60,61 · cargas con aura 73,75,77 · Ki 89,90,92,93,101 · Hakai 98-100,116,127,130-133 · chispas 104,105,118-120 · esferas/explosiones 137,140,141
Whis.png (zip de Bills): sprite suelto sin usar por ahora.

## gblack (95) · gblack_ssj (166) · gblack_rose (101) · turles (67 + 3 derivados)
Originales de Goku Black base en GIF (se normalizaron a PNG). Fondos: gblack blanco · gblack_ssj (243,244,248) · gblack_rose blanco · turles (238,242,242).
gblack: idle 3-7 · guardias 8,9,24,32-35 · estelas 11,12,26-29 · dash 22,23 · salto 20,21 · patadas 40-49 · daño 37-39,54-59 · carga morada 62-64 · guadaña de Ki 75-89 · Ki 92,105,113,114 (los frames 66,68,69 incluyen a Zamasu y no se usan)
gblack_ssj: transformación base→SSJ 1-5 · idle 6-9 · carga 30-32 · golpes 41-51 · guadaña 72-83 · transformación SSJ→Rose 95-120 (esfera 98-100, aura roja 110, siluetas 111-113, pelo rosa 114-117) · Rose en SSJ 121-137 · explosiones rosa 138-141 · esferas 93,156-166
gblack_rose: idle 3-9 · estelas 10-15 · dash 25,26 · carga roja 30-32 · golpes 34-61 · guadaña rosa 66-123 · explosiones 99,100,103,104
turles: idle 1-5 · dash 6 · estelas 7-12 · golpes 13-33 · daño 34-36 · derribo 39 · Ki 42-45,56-58,60-61 · aura 51-53 · Calamity Blaster 58 (derivados 901-903) · esferas 64,67 · pose de esfera 65
Whis.png (zip de Bills): sin usar.
