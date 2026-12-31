'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-jne-vol",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "ID-National",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "JNE Express / J&T Express / Pos Indonesia",
    "officialUrl": "https://jne.co.id/jtr-en",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "JNE JTR Official Terms A.1-A.7 & FAQ (divisor 5000, min 10 kg, <1.3 kg -> 1 / >=1.3 kg -> 2, heavy parcel surcharge, PK1/PK2/PK3 ÷ 6000)",
      "J&T Express Help Center & Packaging Information (divisor 6000, official 30x60x30 / 2.32 kg = 9 kg example, wooden packing Actual + max(3 kg, 30% x Actual))",
      "Pos Indonesia Domestic Shipping Terms (divisor 6000, 300-gram tolerance 1300 g -> 1000 g up to 50,300 g)"
    ],
    "exclusions": [
      "Excludes destination tariff tables, JTR Motor cc-based flat tariffs, cargo insurance premiums, international shipments, and multi-parcel connote waivers",
      "Generic Cargo (÷ 4000), JNE Reg/YES (÷ 6000), 2x multiplier, and +8 cm / +2.5 kg crate margin are non-official industry conventions/proxies"
    ],
    "assumptions": [
      "Single parcel; JTR ratePerKg is a flat-rate simplification; exact 1.300 kg on J&T defaults to lte300 with lt300/strict toggles in Help; packing kayu enforces max(baseRoundedKg, pkRoundedKg) monotonicity floor; PK1/2/3 sort dimensions descending so P is longest side"
    ]
  },
  "ruleSets": [
    {
      "id": "id-courier-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "courier",
      "type": "enum",
      "options": [
        "jne",
        "jnt",
        "pos",
        "jtr",
        "cargo"
      ],
      "default": "jne",
      "privacy": "public",
      "required": true
    },
    {
      "id": "lengthCm",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "5000",
      "default": "35",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "widthCm",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "5000",
      "default": "25",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "heightCm",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "5000",
      "default": "20",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "actualKg",
      "type": "decimal",
      "scale": 3,
      "min": "100",
      "max": "1000000",
      "default": "1.5",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "ratePerKg",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "10000",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "packingKayu",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "toleranceMode",
      "type": "enum",
      "options": [
        "auto",
        "lte300",
        "lt300",
        "strict"
      ],
      "default": "auto",
      "privacy": "public",
      "required": true
    },
    {
      "id": "kayuMethod",
      "type": "enum",
      "options": [
        "auto",
        "double",
        "crate",
        "jnt30",
        "jnePk1",
        "jnePk2",
        "jnePk3"
      ],
      "default": "auto",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "jne-default-35x25x20",
      "kind": "synthetic",
      "values": {
        "courier": "jne",
        "lengthCm": "35",
        "widthCm": "25",
        "heightCm": "20",
        "actualKg": "1.5",
        "ratePerKg": "10000",
        "packingKayu": false,
        "toleranceMode": "auto",
        "kayuMethod": "auto"
      }
    },
    {
      "id": "jtr-official-60x50x30",
      "kind": "synthetic",
      "values": {
        "courier": "jtr",
        "lengthCm": "60",
        "widthCm": "50",
        "heightCm": "30",
        "actualKg": "4",
        "ratePerKg": "8000",
        "packingKayu": false,
        "toleranceMode": "auto",
        "kayuMethod": "auto"
      }
    },
    {
      "id": "jnt-official-30x60x30",
      "kind": "synthetic",
      "values": {
        "courier": "jnt",
        "lengthCm": "30",
        "widthCm": "60",
        "heightCm": "30",
        "actualKg": "2.32",
        "ratePerKg": "10000",
        "packingKayu": false,
        "toleranceMode": "auto",
        "kayuMethod": "auto"
      }
    }
  ],
  "params": {
    "id2026": {
      "minDimTenths": "10",
      "maxDimTenths": "5000",
      "minActualG": "100",
      "maxActualG": "1000000",
      "maxRateIdr": "5000000",
      "couriers": {
        "jne": {
          "divisor": "6000",
          "minKg": "1",
          "defaultTol": "lte300",
          "defaultKayu": "double"
        },
        "jnt": {
          "divisor": "6000",
          "minKg": "1",
          "defaultTol": "lte300",
          "defaultKayu": "jnt30"
        },
        "pos": {
          "divisor": "6000",
          "minKg": "1",
          "defaultTol": "lte300",
          "defaultKayu": "crate"
        },
        "jtr": {
          "divisor": "5000",
          "minKg": "10",
          "defaultTol": "lt300",
          "defaultKayu": "jnePk1"
        },
        "cargo": {
          "divisor": "4000",
          "minKg": "1",
          "defaultTol": "lte300",
          "defaultKayu": "double"
        }
      },
      "kayuSpecs": {
        "double": {
          "divisorOverride": "0",
          "padP": "0",
          "padW": "0",
          "padH": "0",
          "extraActualG": "0"
        },
        "crate": {
          "divisorOverride": "0",
          "padP": "80",
          "padW": "80",
          "padH": "80",
          "extraActualG": "2500"
        },
        "jnt30": {
          "divisorOverride": "0",
          "padP": "0",
          "padW": "0",
          "padH": "0",
          "extraActualG": "0"
        },
        "jnePk1": {
          "divisorOverride": "6000",
          "padP": "130",
          "padW": "50",
          "padH": "50",
          "extraActualG": "0"
        },
        "jnePk2": {
          "divisorOverride": "6000",
          "padP": "170",
          "padW": "90",
          "padH": "90",
          "extraActualG": "0"
        },
        "jnePk3": {
          "divisorOverride": "6000",
          "padP": "190",
          "padW": "120",
          "padH": "120",
          "extraActualG": "0"
        }
      },
      "crateRateWoodIdr": "400000",
      "crateRateTriplekIdr": "650000",
      "crateVolDen": "1000000000",
      "surcharge250Idr": "150000",
      "surcharge300Idr": "200000",
      "surcharge400Idr": "300000",
      "surcharge500PlusIdr": "600000"
    }
  },
  "nodes": [
    {
      "id": "checkedLen",
      "op": "round.clamp",
      "args": [
        "$in.lengthCm"
      ],
      "hardMin": "$p.minDimTenths",
      "hardMax": "$p.maxDimTenths",
      "errorField": "lengthCm"
    },
    {
      "id": "checkedWid",
      "op": "round.clamp",
      "args": [
        "$in.widthCm"
      ],
      "hardMin": "$p.minDimTenths",
      "hardMax": "$p.maxDimTenths",
      "errorField": "widthCm"
    },
    {
      "id": "checkedHei",
      "op": "round.clamp",
      "args": [
        "$in.heightCm"
      ],
      "hardMin": "$p.minDimTenths",
      "hardMax": "$p.maxDimTenths",
      "errorField": "heightCm"
    },
    {
      "id": "checkedActualG",
      "op": "round.clamp",
      "args": [
        "$in.actualKg"
      ],
      "hardMin": "$p.minActualG",
      "hardMax": "$p.maxActualG",
      "errorField": "actualKg"
    },
    {
      "id": "checkedRateIdr",
      "op": "round.clamp",
      "args": [
        "$in.ratePerKg"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxRateIdr",
      "errorField": "ratePerKg"
    },
    {
      "id": "divisorRaw",
      "op": "lookup.exact",
      "args": [
        "$p.couriers",
        "$in.courier"
      ],
      "field": "divisor"
    },
    {
      "id": "divisor",
      "op": "math.add",
      "args": [
        "$n.divisorRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "minKgRaw",
      "op": "lookup.exact",
      "args": [
        "$p.couriers",
        "$in.courier"
      ],
      "field": "minKg"
    },
    {
      "id": "minKg",
      "op": "math.add",
      "args": [
        "$n.minKgRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "defaultTol",
      "op": "lookup.exact",
      "args": [
        "$p.couriers",
        "$in.courier"
      ],
      "field": "defaultTol"
    },
    {
      "id": "defaultKayu",
      "op": "lookup.exact",
      "args": [
        "$p.couriers",
        "$in.courier"
      ],
      "field": "defaultKayu"
    },
    {
      "id": "isTolAuto",
      "op": "logic.eq",
      "args": [
        "$in.toleranceMode",
        {
          "literal": "auto"
        }
      ]
    },
    {
      "id": "effectiveTolMode",
      "op": "logic.if",
      "args": [
        "$n.isTolAuto",
        "$n.defaultTol",
        "$in.toleranceMode"
      ]
    },
    {
      "id": "isStrictTol",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTolMode",
        {
          "literal": "strict"
        }
      ]
    },
    {
      "id": "isLt300Tol",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTolMode",
        {
          "literal": "lt300"
        }
      ]
    },
    {
      "id": "isKayuAuto",
      "op": "logic.eq",
      "args": [
        "$in.kayuMethod",
        {
          "literal": "auto"
        }
      ]
    },
    {
      "id": "effectiveKayuMethod",
      "op": "logic.if",
      "args": [
        "$n.isKayuAuto",
        "$n.defaultKayu",
        "$in.kayuMethod"
      ]
    },
    {
      "id": "isKayuDouble",
      "op": "logic.eq",
      "args": [
        "$n.effectiveKayuMethod",
        {
          "literal": "double"
        }
      ]
    },
    {
      "id": "isKayuJnt30",
      "op": "logic.eq",
      "args": [
        "$n.effectiveKayuMethod",
        {
          "literal": "jnt30"
        }
      ]
    },
    {
      "id": "kayuDivOverride",
      "op": "lookup.exact",
      "args": [
        "$p.kayuSpecs",
        "$n.effectiveKayuMethod"
      ],
      "field": "divisorOverride"
    },
    {
      "id": "kayuPadP",
      "op": "lookup.exact",
      "args": [
        "$p.kayuSpecs",
        "$n.effectiveKayuMethod"
      ],
      "field": "padP"
    },
    {
      "id": "kayuPadW",
      "op": "lookup.exact",
      "args": [
        "$p.kayuSpecs",
        "$n.effectiveKayuMethod"
      ],
      "field": "padW"
    },
    {
      "id": "kayuPadH",
      "op": "lookup.exact",
      "args": [
        "$p.kayuSpecs",
        "$n.effectiveKayuMethod"
      ],
      "field": "padH"
    },
    {
      "id": "kayuExtraActualG",
      "op": "lookup.exact",
      "args": [
        "$p.kayuSpecs",
        "$n.effectiveKayuMethod"
      ],
      "field": "extraActualG"
    },
    {
      "id": "hasKayuDivOverride",
      "op": "logic.gt",
      "args": [
        "$n.kayuDivOverride",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pkDivisor",
      "op": "logic.if",
      "args": [
        "$n.hasKayuDivOverride",
        "$n.kayuDivOverride",
        "$n.divisor"
      ]
    },
    {
      "id": "maxLW",
      "op": "math.max",
      "args": [
        "$n.checkedLen",
        "$n.checkedWid"
      ]
    },
    {
      "id": "dimMax",
      "op": "math.max",
      "args": [
        "$n.maxLW",
        "$n.checkedHei"
      ]
    },
    {
      "id": "minLW",
      "op": "math.min",
      "args": [
        "$n.checkedLen",
        "$n.checkedWid"
      ]
    },
    {
      "id": "dimMin",
      "op": "math.min",
      "args": [
        "$n.minLW",
        "$n.checkedHei"
      ]
    },
    {
      "id": "sumLW",
      "op": "math.add",
      "args": [
        "$n.checkedLen",
        "$n.checkedWid"
      ]
    },
    {
      "id": "sumLWH",
      "op": "math.add",
      "args": [
        "$n.sumLW",
        "$n.checkedHei"
      ]
    },
    {
      "id": "sumMaxMin",
      "op": "math.add",
      "args": [
        "$n.dimMax",
        "$n.dimMin"
      ]
    },
    {
      "id": "dimMid",
      "op": "math.sub",
      "args": [
        "$n.sumLWH",
        "$n.sumMaxMin"
      ]
    },
    {
      "id": "baseAreaLW",
      "op": "math.mul",
      "args": [
        "$n.checkedLen",
        "$n.checkedWid"
      ]
    },
    {
      "id": "baseVolNum",
      "op": "math.mul",
      "args": [
        "$n.baseAreaLW",
        "$n.checkedHei"
      ]
    },
    {
      "id": "baseVolG",
      "op": "math.divRound",
      "args": [
        "$n.baseVolNum",
        "$n.divisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "baseActualNum",
      "op": "math.mul",
      "args": [
        "$n.checkedActualG",
        "$n.divisor"
      ]
    },
    {
      "id": "baseWinNum",
      "op": "math.max",
      "args": [
        "$n.baseVolNum",
        "$n.baseActualNum"
      ]
    },
    {
      "id": "baseWinG",
      "op": "math.divRound",
      "args": [
        "$n.baseWinNum",
        "$n.divisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "baseUnitNum",
      "op": "math.mul",
      "args": [
        "$n.divisor",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "baseTolNum",
      "op": "math.mul",
      "args": [
        "$n.divisor",
        {
          "int": "300"
        }
      ]
    },
    {
      "id": "baseWholeKg",
      "op": "math.divRound",
      "args": [
        "$n.baseWinNum",
        "$n.baseUnitNum"
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "baseWholeNum",
      "op": "math.mul",
      "args": [
        "$n.baseWholeKg",
        "$n.baseUnitNum"
      ]
    },
    {
      "id": "baseRemNum",
      "op": "math.sub",
      "args": [
        "$n.baseWinNum",
        "$n.baseWholeNum"
      ]
    },
    {
      "id": "baseOverStrict",
      "op": "logic.gt",
      "args": [
        "$n.baseRemNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseOverLte",
      "op": "logic.gt",
      "args": [
        "$n.baseRemNum",
        "$n.baseTolNum"
      ]
    },
    {
      "id": "baseOverLt",
      "op": "logic.gte",
      "args": [
        "$n.baseRemNum",
        "$n.baseTolNum"
      ]
    },
    {
      "id": "baseOverTolMode",
      "op": "logic.if",
      "args": [
        "$n.isLt300Tol",
        "$n.baseOverLt",
        "$n.baseOverLte"
      ]
    },
    {
      "id": "baseShouldBump",
      "op": "logic.if",
      "args": [
        "$n.isStrictTol",
        "$n.baseOverStrict",
        "$n.baseOverTolMode"
      ]
    },
    {
      "id": "baseBumpedKg",
      "op": "math.add",
      "args": [
        "$n.baseWholeKg",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "baseRawRoundedKg",
      "op": "logic.if",
      "args": [
        "$n.baseShouldBump",
        "$n.baseBumpedKg",
        "$n.baseWholeKg"
      ]
    },
    {
      "id": "baseRoundedKg",
      "op": "math.max",
      "args": [
        "$n.minKg",
        "$n.baseRawRoundedKg"
      ]
    },
    {
      "id": "diffVolAct",
      "op": "math.sub",
      "args": [
        "$n.baseVolG",
        "$n.checkedActualG"
      ]
    },
    {
      "id": "diffActVol",
      "op": "math.sub",
      "args": [
        "$n.checkedActualG",
        "$n.baseVolG"
      ]
    },
    {
      "id": "absDiffVolAct",
      "op": "math.max",
      "args": [
        "$n.diffVolAct",
        "$n.diffActVol"
      ]
    },
    {
      "id": "isBaseTie",
      "op": "logic.lt",
      "args": [
        "$n.absDiffVolAct",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "isBaseVolGt",
      "op": "logic.gt",
      "args": [
        "$n.baseVolG",
        "$n.checkedActualG"
      ]
    },
    {
      "id": "baseNonTieWinner",
      "op": "logic.if",
      "args": [
        "$n.isBaseVolGt",
        {
          "literal": "volumetric"
        },
        {
          "literal": "actual"
        }
      ]
    },
    {
      "id": "baseWinner",
      "op": "logic.if",
      "args": [
        "$n.isBaseTie",
        {
          "literal": "tie"
        },
        "$n.baseNonTieWinner"
      ]
    },
    {
      "id": "jnt30PctG",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedActualG",
        {
          "int": "30"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jnt30ExtraG",
      "op": "math.max",
      "args": [
        {
          "int": "3000"
        },
        "$n.jnt30PctG"
      ]
    },
    {
      "id": "pkActualExtraG",
      "op": "logic.if",
      "args": [
        "$n.isKayuJnt30",
        "$n.jnt30ExtraG",
        "$n.kayuExtraActualG"
      ]
    },
    {
      "id": "pkActualG",
      "op": "math.add",
      "args": [
        "$n.checkedActualG",
        "$n.pkActualExtraG"
      ]
    },
    {
      "id": "pkActualNum",
      "op": "math.mul",
      "args": [
        "$n.pkActualG",
        "$n.pkDivisor"
      ]
    },
    {
      "id": "pkDimP",
      "op": "math.add",
      "args": [
        "$n.dimMax",
        "$n.kayuPadP"
      ]
    },
    {
      "id": "pkDimW",
      "op": "math.add",
      "args": [
        "$n.dimMid",
        "$n.kayuPadW"
      ]
    },
    {
      "id": "pkDimH",
      "op": "math.add",
      "args": [
        "$n.dimMin",
        "$n.kayuPadH"
      ]
    },
    {
      "id": "pkAreaPW",
      "op": "math.mul",
      "args": [
        "$n.pkDimP",
        "$n.pkDimW"
      ]
    },
    {
      "id": "pkVolNum",
      "op": "math.mul",
      "args": [
        "$n.pkAreaPW",
        "$n.pkDimH"
      ]
    },
    {
      "id": "pkVolG",
      "op": "math.divRound",
      "args": [
        "$n.pkVolNum",
        "$n.pkDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pkWinNum",
      "op": "math.max",
      "args": [
        "$n.pkVolNum",
        "$n.pkActualNum"
      ]
    },
    {
      "id": "pkWinG",
      "op": "math.divRound",
      "args": [
        "$n.pkWinNum",
        "$n.pkDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pkUnitNum",
      "op": "math.mul",
      "args": [
        "$n.pkDivisor",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "pkTolNum",
      "op": "math.mul",
      "args": [
        "$n.pkDivisor",
        {
          "int": "300"
        }
      ]
    },
    {
      "id": "pkWholeKg",
      "op": "math.divRound",
      "args": [
        "$n.pkWinNum",
        "$n.pkUnitNum"
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pkWholeNum",
      "op": "math.mul",
      "args": [
        "$n.pkWholeKg",
        "$n.pkUnitNum"
      ]
    },
    {
      "id": "pkRemNum",
      "op": "math.sub",
      "args": [
        "$n.pkWinNum",
        "$n.pkWholeNum"
      ]
    },
    {
      "id": "pkOverStrict",
      "op": "logic.gt",
      "args": [
        "$n.pkRemNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pkOverLte",
      "op": "logic.gt",
      "args": [
        "$n.pkRemNum",
        "$n.pkTolNum"
      ]
    },
    {
      "id": "pkOverLt",
      "op": "logic.gte",
      "args": [
        "$n.pkRemNum",
        "$n.pkTolNum"
      ]
    },
    {
      "id": "pkOverTolMode",
      "op": "logic.if",
      "args": [
        "$n.isLt300Tol",
        "$n.pkOverLt",
        "$n.pkOverLte"
      ]
    },
    {
      "id": "pkShouldBump",
      "op": "logic.if",
      "args": [
        "$n.isStrictTol",
        "$n.pkOverStrict",
        "$n.pkOverTolMode"
      ]
    },
    {
      "id": "pkBumpedKg",
      "op": "math.add",
      "args": [
        "$n.pkWholeKg",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "pkRawUnflooredKg",
      "op": "logic.if",
      "args": [
        "$n.pkShouldBump",
        "$n.pkBumpedKg",
        "$n.pkWholeKg"
      ]
    },
    {
      "id": "pkMinCheckedKg",
      "op": "math.max",
      "args": [
        "$n.minKg",
        "$n.pkRawUnflooredKg"
      ]
    },
    {
      "id": "pkFlooredKg",
      "op": "math.max",
      "args": [
        "$n.baseRoundedKg",
        "$n.pkMinCheckedKg"
      ]
    },
    {
      "id": "pkFloorRawCond",
      "op": "logic.lt",
      "args": [
        "$n.pkMinCheckedKg",
        "$n.baseRoundedKg"
      ]
    },
    {
      "id": "isNonDoubleKayu",
      "op": "logic.not",
      "args": [
        "$n.isKayuDouble"
      ]
    },
    {
      "id": "kayuFloorTriggered",
      "op": "logic.and",
      "args": [
        "$in.packingKayu",
        "$n.isNonDoubleKayu",
        "$n.pkFloorRawCond"
      ]
    },
    {
      "id": "doubleKg",
      "op": "math.mul",
      "args": [
        "$n.baseRoundedKg",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "doubleWinG",
      "op": "math.mul",
      "args": [
        "$n.baseWinG",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "kayuRoundedKg",
      "op": "logic.if",
      "args": [
        "$n.isKayuDouble",
        "$n.doubleKg",
        "$n.pkFlooredKg"
      ]
    },
    {
      "id": "finalRoundedKg",
      "op": "logic.if",
      "args": [
        "$in.packingKayu",
        "$n.kayuRoundedKg",
        "$n.baseRoundedKg"
      ]
    },
    {
      "id": "kayuVolG",
      "op": "logic.if",
      "args": [
        "$n.isKayuDouble",
        "$n.baseVolG",
        "$n.pkVolG"
      ]
    },
    {
      "id": "finalVolG",
      "op": "logic.if",
      "args": [
        "$in.packingKayu",
        "$n.kayuVolG",
        "$n.baseVolG"
      ]
    },
    {
      "id": "kayuActualG",
      "op": "logic.if",
      "args": [
        "$n.isKayuDouble",
        "$n.checkedActualG",
        "$n.pkActualG"
      ]
    },
    {
      "id": "finalActualG",
      "op": "logic.if",
      "args": [
        "$in.packingKayu",
        "$n.kayuActualG",
        "$n.checkedActualG"
      ]
    },
    {
      "id": "kayuWinG",
      "op": "logic.if",
      "args": [
        "$n.isKayuDouble",
        "$n.doubleWinG",
        "$n.pkWinG"
      ]
    },
    {
      "id": "finalWinG",
      "op": "logic.if",
      "args": [
        "$in.packingKayu",
        "$n.kayuWinG",
        "$n.baseWinG"
      ]
    },
    {
      "id": "pkDiffVA",
      "op": "math.sub",
      "args": [
        "$n.pkVolG",
        "$n.pkActualG"
      ]
    },
    {
      "id": "pkDiffAV",
      "op": "math.sub",
      "args": [
        "$n.pkActualG",
        "$n.pkVolG"
      ]
    },
    {
      "id": "pkAbsDiff",
      "op": "math.max",
      "args": [
        "$n.pkDiffVA",
        "$n.pkDiffAV"
      ]
    },
    {
      "id": "isPkTie",
      "op": "logic.lt",
      "args": [
        "$n.pkAbsDiff",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "isPkVolGt",
      "op": "logic.gt",
      "args": [
        "$n.pkVolG",
        "$n.pkActualG"
      ]
    },
    {
      "id": "pkNonTieWinner",
      "op": "logic.if",
      "args": [
        "$n.isPkVolGt",
        {
          "literal": "volumetric"
        },
        {
          "literal": "actual"
        }
      ]
    },
    {
      "id": "pkWinner",
      "op": "logic.if",
      "args": [
        "$n.isPkTie",
        {
          "literal": "tie"
        },
        "$n.pkNonTieWinner"
      ]
    },
    {
      "id": "kayuWinner",
      "op": "logic.if",
      "args": [
        "$n.isKayuDouble",
        "$n.baseWinner",
        "$n.pkWinner"
      ]
    },
    {
      "id": "finalWinner",
      "op": "logic.if",
      "args": [
        "$in.packingKayu",
        "$n.kayuWinner",
        "$n.baseWinner"
      ]
    },
    {
      "id": "isBelowMinKg",
      "op": "logic.lt",
      "args": [
        "$n.baseWholeKg",
        "$n.minKg"
      ]
    },
    {
      "id": "isExactRem",
      "op": "logic.eq",
      "args": [
        "$n.baseRemNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nonMinNonExactStatus",
      "op": "logic.if",
      "args": [
        "$n.baseShouldBump",
        {
          "literal": "rounded_up"
        },
        {
          "literal": "rounded_down"
        }
      ]
    },
    {
      "id": "nonMinStatus",
      "op": "logic.if",
      "args": [
        "$n.isExactRem",
        {
          "literal": "exact"
        },
        "$n.nonMinNonExactStatus"
      ]
    },
    {
      "id": "roundingStatus",
      "op": "logic.if",
      "args": [
        "$n.isBelowMinKg",
        {
          "literal": "min"
        },
        "$n.nonMinStatus"
      ]
    },
    {
      "id": "kayuExtraKg",
      "op": "math.sub",
      "args": [
        "$n.finalRoundedKg",
        "$n.baseRoundedKg"
      ]
    },
    {
      "id": "baseCostIdr",
      "op": "math.mul",
      "args": [
        "$n.baseRoundedKg",
        "$n.checkedRateIdr"
      ]
    },
    {
      "id": "finalCostIdr",
      "op": "math.mul",
      "args": [
        "$n.finalRoundedKg",
        "$n.checkedRateIdr"
      ]
    },
    {
      "id": "kayuExtraCostIdr",
      "op": "math.sub",
      "args": [
        "$n.finalCostIdr",
        "$n.baseCostIdr"
      ]
    },
    {
      "id": "crateRefIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseVolNum",
        "$p.crateRateWoodIdr",
        "$p.crateVolDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "triplekRefIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseVolNum",
        "$p.crateRateTriplekIdr",
        "$p.crateVolDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isJtr",
      "op": "logic.eq",
      "args": [
        "$in.courier",
        {
          "literal": "jtr"
        }
      ]
    },
    {
      "id": "ge250",
      "op": "logic.gte",
      "args": [
        "$n.finalRoundedKg",
        {
          "int": "250"
        }
      ]
    },
    {
      "id": "ge300",
      "op": "logic.gte",
      "args": [
        "$n.finalRoundedKg",
        {
          "int": "300"
        }
      ]
    },
    {
      "id": "ge400",
      "op": "logic.gte",
      "args": [
        "$n.finalRoundedKg",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "isExact500",
      "op": "logic.eq",
      "args": [
        "$n.finalRoundedKg",
        {
          "int": "500"
        }
      ]
    },
    {
      "id": "gt500",
      "op": "logic.gt",
      "args": [
        "$n.finalRoundedKg",
        {
          "int": "500"
        }
      ]
    },
    {
      "id": "surch400Plus",
      "op": "logic.if",
      "args": [
        "$n.gt500",
        "$p.surcharge500PlusIdr",
        "$p.surcharge400Idr"
      ]
    },
    {
      "id": "surch400Final",
      "op": "logic.if",
      "args": [
        "$n.isExact500",
        {
          "int": "0"
        },
        "$n.surch400Plus"
      ]
    },
    {
      "id": "surch300Plus",
      "op": "logic.if",
      "args": [
        "$n.ge400",
        "$n.surch400Final",
        "$p.surcharge300Idr"
      ]
    },
    {
      "id": "surch250Plus",
      "op": "logic.if",
      "args": [
        "$n.ge300",
        "$n.surch300Plus",
        "$p.surcharge250Idr"
      ]
    },
    {
      "id": "surchRaw",
      "op": "logic.if",
      "args": [
        "$n.ge250",
        "$n.surch250Plus",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "handlingSurchargeRaw",
      "op": "logic.if",
      "args": [
        "$n.isJtr",
        "$n.surchRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "handlingSurchargeIdr",
      "op": "math.add",
      "args": [
        "$n.handlingSurchargeRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "jtrSurchNonGapStatus",
      "op": "logic.if",
      "args": [
        "$n.ge250",
        {
          "literal": "applied"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "jtrSurchStatus",
      "op": "logic.if",
      "args": [
        "$n.isExact500",
        {
          "literal": "verify"
        },
        "$n.jtrSurchNonGapStatus"
      ]
    },
    {
      "id": "handlingSurchargeStatus",
      "op": "logic.if",
      "args": [
        "$n.isJtr",
        "$n.jtrSurchStatus",
        {
          "literal": "none"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "divisor",
      "ref": "$n.divisor",
      "type": "integer"
    },
    {
      "id": "minKg",
      "ref": "$n.minKg",
      "type": "integer",
      "unit": "kg"
    },
    {
      "id": "effectiveTolMode",
      "ref": "$n.effectiveTolMode",
      "type": "text"
    },
    {
      "id": "effectiveKayuMethod",
      "ref": "$n.effectiveKayuMethod",
      "type": "text"
    },
    {
      "id": "baseVolumetricG",
      "ref": "$n.baseVolG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "baseActualG",
      "ref": "$n.checkedActualG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "baseWinningG",
      "ref": "$n.baseWinG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "baseWholeKg",
      "ref": "$n.baseWholeKg",
      "type": "integer",
      "unit": "kg"
    },
    {
      "id": "baseWinner",
      "ref": "$n.baseWinner",
      "type": "text"
    },
    {
      "id": "baseRoundedKg",
      "ref": "$n.baseRoundedKg",
      "type": "integer",
      "unit": "kg"
    },
    {
      "id": "finalVolumetricG",
      "ref": "$n.finalVolG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "finalActualG",
      "ref": "$n.finalActualG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "finalWinningG",
      "ref": "$n.finalWinG",
      "type": "decimal",
      "scale": 3,
      "unit": "kg"
    },
    {
      "id": "finalWinner",
      "ref": "$n.finalWinner",
      "type": "text"
    },
    {
      "id": "finalRoundedKg",
      "ref": "$n.finalRoundedKg",
      "type": "integer",
      "unit": "kg"
    },
    {
      "id": "kayuExtraKg",
      "ref": "$n.kayuExtraKg",
      "type": "integer",
      "unit": "kg"
    },
    {
      "id": "kayuFloorTriggered",
      "ref": "$n.kayuFloorTriggered",
      "type": "boolean"
    },
    {
      "id": "baseCostIdr",
      "ref": "$n.baseCostIdr",
      "type": "money"
    },
    {
      "id": "finalCostIdr",
      "ref": "$n.finalCostIdr",
      "type": "money"
    },
    {
      "id": "kayuExtraCostIdr",
      "ref": "$n.kayuExtraCostIdr",
      "type": "money"
    },
    {
      "id": "crateRefIdr",
      "ref": "$n.crateRefIdr",
      "type": "money"
    },
    {
      "id": "triplekRefIdr",
      "ref": "$n.triplekRefIdr",
      "type": "money"
    },
    {
      "id": "handlingSurchargeIdr",
      "ref": "$n.handlingSurchargeIdr",
      "type": "money"
    },
    {
      "id": "handlingSurchargeStatus",
      "ref": "$n.handlingSurchargeStatus",
      "type": "text"
    },
    {
      "id": "roundingStatus",
      "ref": "$n.roundingStatus",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "finalRoundedKg",
          "finalCostIdr"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ID-JTR-MIN-10KG-SMALL",
      "ID-JTR-VOL-5000-18KG",
      "ID-JNT-OFFICIAL-30X60X30-9KG",
      "ID-POS-EXACT-1300G-STAYS-1KG",
      "ID-JTR-EXACT-10300G-ROUNDS-11KG",
      "ID-JNT-KAYU-MIN-3KG",
      "ID-JNT-KAYU-30PCT-20KG",
      "ID-JNE-PK1-UNSORTED-DIMS",
      "ID-JTR-PK1-MONOTONICITY-FLOOR",
      "ID-JTR-SURCHARGE-250-500-501"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
