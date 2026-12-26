window.MAPS = {
  "village": {
    "name": "황혼의 목령 마을",
    "bg": "assets/bg/village.png",
    "mask": "assets/masks/village_water.png",
    "worldH": 474,
    "heroSpawn": [
      336,
      302
    ],
    "blocks": [
      {
        "t": "rect",
        "x0": 28,
        "y0": 108,
        "x1": 238,
        "y1": 296
      },
      {
        "t": "circle",
        "x": 62,
        "y": 272,
        "r": 30
      },
      {
        "t": "ellipse",
        "x": 300,
        "y": 105,
        "rx": 110,
        "ry": 95
      },
      {
        "t": "ellipse",
        "x": 320,
        "y": 232,
        "rx": 48,
        "ry": 24
      },
      {
        "t": "circle",
        "x": 392,
        "y": 200,
        "r": 14
      },
      {
        "t": "rect",
        "x0": 552,
        "y0": 15,
        "x1": 674,
        "y1": 198
      },
      {
        "t": "circle",
        "x": 538,
        "y": 172,
        "r": 12
      },
      {
        "t": "rect",
        "x0": 668,
        "y0": 108,
        "x1": 818,
        "y1": 262
      },
      {
        "t": "circle",
        "x": 660,
        "y": 214,
        "r": 15
      },
      {
        "t": "rect",
        "x0": 770,
        "y0": 276,
        "x1": 844,
        "y1": 306
      },
      {
        "t": "circle",
        "x": 582,
        "y": 282,
        "r": 24
      },
      {
        "t": "circle",
        "x": 604,
        "y": 290,
        "r": 14
      },
      {
        "t": "circle",
        "x": 780,
        "y": 420,
        "r": 70
      },
      {
        "t": "circle",
        "x": 720,
        "y": 458,
        "r": 40
      },
      {
        "t": "circle",
        "x": 634,
        "y": 335,
        "r": 18
      },
      {
        "t": "circle",
        "x": 137,
        "y": 358,
        "r": 10
      },
      {
        "t": "circle",
        "x": 200,
        "y": 355,
        "r": 12
      },
      {
        "t": "circle",
        "x": 298,
        "y": 352,
        "r": 12
      },
      {
        "t": "circle",
        "x": 257,
        "y": 374,
        "r": 26
      },
      {
        "t": "ellipse",
        "x": 308,
        "y": 402,
        "rx": 28,
        "ry": 15
      },
      {
        "t": "rect",
        "x0": 0,
        "y0": 356,
        "x1": 112,
        "y1": 396
      },
      {
        "t": "rect",
        "x0": 0,
        "y0": 398,
        "x1": 220,
        "y1": 474
      },
      {
        "t": "rect",
        "x0": 168,
        "y0": 396,
        "x1": 258,
        "y1": 474
      },
      {
        "t": "circle",
        "x": 282,
        "y": 466,
        "r": 40
      },
      {
        "t": "circle",
        "x": 366,
        "y": 375,
        "r": 16
      },
      {
        "t": "rect",
        "x0": 0,
        "y0": 276,
        "x1": 58,
        "y1": 308
      },
      {
        "t": "rect",
        "x0": 0,
        "y0": 0,
        "x1": 58,
        "y1": 232
      },
      {
        "t": "rect",
        "x0": 55,
        "y0": 0,
        "x1": 190,
        "y1": 50
      },
      {
        "t": "circle",
        "x": 725,
        "y": 30,
        "r": 48
      },
      {
        "t": "circle",
        "x": 820,
        "y": 30,
        "r": 45
      }
    ],
    "exits": [
      {
        "x0": 828,
        "y0": 310,
        "x1": 844,
        "y1": 354,
        "to": "field",
        "sx": 20,
        "sy": 268,
        "dir": "right"
      }
    ],
    "grass": [],
    "sense": [
      {
        "id": "tree",
        "short": "고목",
        "name": "새싹 고목",
        "x": 250,
        "y": 212,
        "r": 55,
        "seal": "고목의 인장"
      },
      {
        "id": "ruin",
        "short": "석문",
        "name": "이끼 낀 석문",
        "x": 585,
        "y": 222,
        "r": 58,
        "seal": "석문의 인장"
      },
      {
        "id": "water",
        "short": "물가",
        "name": "맑은 연못",
        "x": 445,
        "y": 340,
        "r": 58,
        "seal": null
      },
      {
        "id": "fire",
        "short": "모닥불",
        "name": "모닥불",
        "x": 257,
        "y": 374,
        "r": 52,
        "seal": "모닥불의 인장"
      }
    ],
    "entities": [
      {
        "id": "mother",
        "kind": "npc",
        "name": "어머니",
        "sprite": "comp-yeonhwa",
        "x": 215,
        "y": 362,
        "r": 34
      },
      {
        "id": "elder",
        "kind": "npc",
        "name": "장로",
        "sprite": "npc-elder",
        "x": 400,
        "y": 258,
        "r": 32
      },
      {
        "id": "soli",
        "kind": "comp",
        "name": "솔이",
        "sprite": "comp-soli",
        "x": 135,
        "y": 318,
        "r": 30
      },
      {
        "id": "noeul",
        "kind": "comp",
        "name": "노을",
        "sprite": "comp-noeul",
        "x": 245,
        "y": 322,
        "r": 30
      },
      {
        "id": "doyun",
        "kind": "comp",
        "name": "도윤",
        "sprite": "comp-doyun",
        "x": 690,
        "y": 288,
        "r": 30
      }
    ],
    "density": []
  },
  "field": {
    "name": "안개 숲길",
    "bg": "assets/bg/field.png",
    "mask": "assets/masks/field_water.png",
    "worldH": 474,
    "heroSpawn": [
      20,
      268
    ],
    "blocks": [
      {
        "t": "rect",
        "x0": 0,
        "y0": 0,
        "x1": 440,
        "y1": 92
      },
      {
        "t": "circle",
        "x": 472,
        "y": 98,
        "r": 34
      },
      {
        "t": "rect",
        "x0": 640,
        "y0": 0,
        "x1": 844,
        "y1": 78
      },
      {
        "t": "circle",
        "x": 750,
        "y": 105,
        "r": 30
      },
      {
        "t": "circle",
        "x": 32,
        "y": 150,
        "r": 62
      },
      {
        "t": "circle",
        "x": 360,
        "y": 110,
        "r": 26
      },
      {
        "t": "circle",
        "x": 375,
        "y": 212,
        "r": 16
      },
      {
        "t": "rect",
        "x0": 545,
        "y0": 100,
        "x1": 722,
        "y1": 222
      },
      {
        "t": "circle",
        "x": 826,
        "y": 250,
        "r": 52
      },
      {
        "t": "circle",
        "x": 28,
        "y": 350,
        "r": 44
      },
      {
        "t": "circle",
        "x": 330,
        "y": 365,
        "r": 22
      },
      {
        "t": "circle",
        "x": 388,
        "y": 348,
        "r": 24
      },
      {
        "t": "circle",
        "x": 440,
        "y": 326,
        "r": 22
      },
      {
        "t": "ellipse",
        "x": 527,
        "y": 346,
        "rx": 36,
        "ry": 46
      },
      {
        "t": "circle",
        "x": 290,
        "y": 462,
        "r": 42
      },
      {
        "t": "circle",
        "x": 440,
        "y": 458,
        "r": 52
      },
      {
        "t": "circle",
        "x": 660,
        "y": 462,
        "r": 42
      },
      {
        "t": "circle",
        "x": 770,
        "y": 436,
        "r": 74
      },
      {
        "t": "circle",
        "x": 75,
        "y": 296,
        "r": 12
      }
    ],
    "exits": [
      {
        "x0": 0,
        "y0": 238,
        "x1": 10,
        "y1": 302,
        "to": "village",
        "sx": 812,
        "sy": 326,
        "dir": "left"
      },
      {
        "x0": 516,
        "y0": 14,
        "x1": 612,
        "y1": 26,
        "to": "ruins",
        "sx": 52,
        "sy": 366,
        "dir": "up"
      }
    ],
    "grass": [
      {
        "x0": 40,
        "y0": 320,
        "x1": 296,
        "y1": 474
      }
    ],
    "sense": [
      {
        "id": "fpond",
        "short": "연못",
        "name": "숲길 연못",
        "x": 300,
        "y": 252,
        "r": 60,
        "seal": null
      }
    ],
    "entities": [
      {
        "id": "cheongpa",
        "kind": "comp",
        "name": "청파",
        "sprite": "comp-cheongpa",
        "x": 470,
        "y": 262,
        "r": 30
      },
      {
        "id": "myo",
        "kind": "comp",
        "name": "그림자 묘",
        "sprite": "comp-myo",
        "x": 786,
        "y": 330,
        "r": 30
      },
      {
        "id": "sign",
        "kind": "sign",
        "name": "이끼 낀 이정표",
        "sprite": null,
        "x": 560,
        "y": 74,
        "r": 30,
        "lines": [
          "이정표 — 「북쪽 수로 유적 · 물이 잠든 성지」",
          "안개 너머에서 물소리와 함께, 누군가의 노래가 들려온다."
        ]
      }
    ],
    "density": [
      {
        "id": "den",
        "kind": "den",
        "act": "wild",
        "name": "갈라진 그루터기",
        "x": 527,
        "y": 392,
        "r": 38
      },
      {
        "id": "fieldChest",
        "kind": "gather",
        "name": "숲길 보급 상자",
        "sprite": "prop-chest",
        "x": 140,
        "y": 258,
        "r": 32,
        "item": "herbHi",
        "qty": 1
      },
      {
        "id": "fieldHerb",
        "kind": "gather",
        "name": "이슬 약초밭",
        "sprite": "prop-herb",
        "x": 312,
        "y": 300,
        "r": 32,
        "item": "tonic",
        "qty": 1
      }
    ]
  },
  "ruins": {
    "name": "부서진 수로 유적",
    "bg": "assets/bg/ruins.png",
    "mask": "assets/masks/ruins_water.png",
    "worldH": 474,
    "heroSpawn": [
      52,
      366
    ],
    "walk": [
      {
        "x0": 22,
        "y0": 326,
        "x1": 212,
        "y1": 398
      },
      {
        "x0": 54,
        "y0": 156,
        "x1": 144,
        "y1": 328
      },
      {
        "x0": 46,
        "y0": 126,
        "x1": 204,
        "y1": 194
      },
      {
        "x0": 156,
        "y0": 124,
        "x1": 326,
        "y1": 176
      },
      {
        "x0": 316,
        "y0": 26,
        "x1": 558,
        "y1": 174
      },
      {
        "x0": 550,
        "y0": 96,
        "x1": 754,
        "y1": 168
      },
      {
        "x0": 696,
        "y0": 154,
        "x1": 786,
        "y1": 314
      },
      {
        "x0": 552,
        "y0": 306,
        "x1": 820,
        "y1": 398
      },
      {
        "x0": 198,
        "y0": 336,
        "x1": 416,
        "y1": 384
      },
      {
        "x0": 408,
        "y0": 336,
        "x1": 562,
        "y1": 370
      }
    ],
    "blocks": [
      {
        "t": "circle",
        "x": 340,
        "y": 104,
        "r": 11
      },
      {
        "t": "circle",
        "x": 520,
        "y": 104,
        "r": 11
      },
      {
        "t": "circle",
        "x": 704,
        "y": 342,
        "r": 14
      }
    ],
    "exits": [
      {
        "x0": 24,
        "y0": 390,
        "x1": 80,
        "y1": 404,
        "to": "field",
        "sx": 564,
        "sy": 34,
        "dir": "down"
      }
    ],
    "grass": [],
    "sense": [
      {
        "id": "rstele",
        "short": "석비",
        "name": "숨은 수로 석비",
        "x": 110,
        "y": 186,
        "r": 46,
        "seal": null
      }
    ],
    "entities": [],
    "props": [
      {
        "id": "stele",
        "kind": "prop",
        "sprite": "prop-stele",
        "x": 110,
        "y": 178,
        "flag": "ruinsStele"
      },
      {
        "id": "guardian",
        "kind": "boss",
        "name": "조류의 수호자",
        "sprite": "enemy-guardian",
        "x": 430,
        "y": 112,
        "r": 54,
        "flag": "ruinsStele",
        "offFlag": "ruinsBoss",
        "scale": 0.9
      }
    ],
    "density": [
      {
        "id": "altar",
        "kind": "den",
        "act": "altar",
        "name": "수로 제단",
        "x": 430,
        "y": 152,
        "r": 44
      },
      {
        "id": "crabDen",
        "kind": "den",
        "act": "wild",
        "name": "갑각수 굴",
        "x": 606,
        "y": 330,
        "r": 34
      },
      {
        "id": "ruinsChest",
        "kind": "gather",
        "name": "수로의 낡은 상자",
        "sprite": "prop-chest",
        "x": 790,
        "y": 386,
        "r": 32,
        "item": "tonic",
        "qty": 1
      }
    ]
  }
};
