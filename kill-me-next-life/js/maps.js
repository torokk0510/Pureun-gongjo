window.MAPS = {
  "village": {
    "name": "황혼의 목령 마을",
    "bg": "assets/bg/village.png",
    "mask": "assets/masks/village_water.png",
    "worldH": 474,
    "heroSpawn": [336, 302],
    "blocks": [
      {"t": "rect", "x0": 28, "y0": 108, "x1": 238, "y1": 296},
      {"t": "circle", "x": 62, "y": 272, "r": 30},
      {"t": "ellipse", "x": 300, "y": 105, "rx": 110, "ry": 95},
      {"t": "ellipse", "x": 320, "y": 232, "rx": 48, "ry": 24},
      {"t": "circle", "x": 392, "y": 200, "r": 14},
      {"t": "rect", "x0": 552, "y0": 15, "x1": 674, "y1": 198},
      {"t": "circle", "x": 538, "y": 172, "r": 12},
      {"t": "rect", "x0": 668, "y0": 108, "x1": 818, "y1": 262},
      {"t": "circle", "x": 660, "y": 214, "r": 15},
      {"t": "rect", "x0": 770, "y0": 276, "x1": 844, "y1": 306},
      {"t": "circle", "x": 582, "y": 282, "r": 24},
      {"t": "circle", "x": 604, "y": 290, "r": 14},
      {"t": "circle", "x": 780, "y": 420, "r": 70},
      {"t": "circle", "x": 720, "y": 458, "r": 40},
      {"t": "circle", "x": 634, "y": 335, "r": 18},
      {"t": "circle", "x": 137, "y": 358, "r": 10},
      {"t": "circle", "x": 200, "y": 355, "r": 12},
      {"t": "circle", "x": 298, "y": 352, "r": 12},
      {"t": "circle", "x": 257, "y": 374, "r": 26},
      {"t": "ellipse", "x": 308, "y": 402, "rx": 28, "ry": 15},
      {"t": "rect", "x0": 0, "y0": 356, "x1": 112, "y1": 396},
      {"t": "rect", "x0": 0, "y0": 398, "x1": 220, "y1": 474},
      {"t": "rect", "x0": 168, "y0": 396, "x1": 258, "y1": 474},
      {"t": "circle", "x": 282, "y": 466, "r": 40},
      {"t": "circle", "x": 366, "y": 375, "r": 16},
      {"t": "rect", "x0": 0, "y0": 276, "x1": 58, "y1": 308},
      {"t": "rect", "x0": 0, "y0": 0, "x1": 58, "y1": 232},
      {"t": "rect", "x0": 55, "y0": 0, "x1": 190, "y1": 50},
      {"t": "circle", "x": 725, "y": 30, "r": 48},
      {"t": "circle", "x": 820, "y": 30, "r": 45}
    ],
    "exits": [
      {"x0": 828, "y0": 310, "x1": 844, "y1": 354, "to": "field", "sx": 20, "sy": 268}
    ],
    "grass": [],
    "sense": [
      {"id": "tree", "short": "고목", "name": "새싹 고목", "x": 250, "y": 212, "r": 55, "seal": "고목의 인장"},
      {"id": "ruin", "short": "석문", "name": "이끼 낀 석문", "x": 585, "y": 222, "r": 58, "seal": "석문의 인장"},
      {"id": "water", "short": "물가", "name": "맑은 연못", "x": 445, "y": 340, "r": 58, "seal": "물가의 인장"},
      {"id": "fire", "short": "모닥불", "name": "모닥불", "x": 257, "y": 374, "r": 52, "seal": "모닥불의 인장"}
    ],
    "entities": [
      {"id": "mother", "kind": "npc", "name": "어머니", "sprite": "comp-yeonhwa", "x": 215, "y": 362, "r": 34},
      {"id": "elder", "kind": "npc", "name": "장로", "sprite": "npc-elder", "x": 400, "y": 258, "r": 32},
      {"id": "soli", "kind": "comp", "name": "솔이", "sprite": "comp-soli", "x": 135, "y": 318, "r": 30},
      {"id": "noeul", "kind": "comp", "name": "노을", "sprite": "comp-noeul", "x": 245, "y": 322, "r": 30},
      {"id": "doyun", "kind": "comp", "name": "도윤", "sprite": "comp-doyun", "x": 690, "y": 288, "r": 30}
    ],
    "density": []
  },
  "field": {
    "name": "야생의 목령 숲길",
    "bg": "assets/bg/field.png",
    "mask": "assets/masks/field_water.png",
    "worldH": 474,
    "heroSpawn": [20, 268],
    "blocks": [
      {"t": "rect", "x0": 0, "y0": 0, "x1": 440, "y1": 92},
      {"t": "circle", "x": 472, "y": 98, "r": 34},
      {"t": "rect", "x0": 640, "y0": 0, "x1": 844, "y1": 78},
      {"t": "circle", "x": 750, "y": 105, "r": 30},
      {"t": "circle", "x": 32, "y": 150, "r": 62},
      {"t": "circle", "x": 360, "y": 110, "r": 26},
      {"t": "circle", "x": 375, "y": 212, "r": 16},
      {"t": "rect", "x0": 545, "y0": 100, "x1": 722, "y1": 222},
      {"t": "circle", "x": 826, "y": 250, "r": 52},
      {"t": "circle", "x": 28, "y": 350, "r": 44},
      {"t": "circle", "x": 330, "y": 365, "r": 22},
      {"t": "circle", "x": 388, "y": 348, "r": 24},
      {"t": "circle", "x": 440, "y": 326, "r": 22},
      {"t": "ellipse", "x": 527, "y": 346, "rx": 36, "ry": 46},
      {"t": "circle", "x": 290, "y": 462, "r": 42},
      {"t": "circle", "x": 440, "y": 458, "r": 52},
      {"t": "circle", "x": 660, "y": 462, "r": 42},
      {"t": "circle", "x": 770, "y": 436, "r": 74},
      {"t": "circle", "x": 75, "y": 296, "r": 12}
    ],
    "exits": [
      {"x0": 0, "y0": 238, "x1": 10, "y1": 302, "to": "village", "sx": 812, "sy": 326}
    ],
    "grass": [
      {"x0": 40, "y0": 320, "x1": 296, "y1": 474}
    ],
    "sense": [
      {"id": "fpond", "short": "연못", "name": "숲길 연못", "x": 300, "y": 252, "r": 60, "seal": null}
    ],
    "entities": [
      {"id": "cheongpa", "kind": "comp", "name": "청파", "sprite": "comp-cheongpa", "x": 470, "y": 262, "r": 30},
      {"id": "myo", "kind": "comp", "name": "그림자 묘", "sprite": "comp-myo", "x": 786, "y": 330, "r": 30}
    ],
    "density": [
      {"id": "den", "kind": "den", "name": "갈라진 그루터기", "x": 527, "y": 392, "r": 38}
    ]
  }
};
