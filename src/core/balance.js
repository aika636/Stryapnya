// Все числа игры в одном месте.
const freeze = o => { Object.values(o).forEach(v => v && typeof v === 'object' && freeze(v)); return Object.freeze(o); };

const heatTiming = {
    center: 9,            // центр золотого окна, с после начала нагрева
    centerJitter: 1,      // разброс центра по seed, ±с
    window: 2.5,          // ширина золотого окна, с
    overdoneSpan: 2,      // время от конца окна до подгорания, с
    autoLiftAfter: 5,     // время от конца окна до монолита, с
    rawUntil: 0.3,        // доля времени до окна, пока порция ещё «сырая»
    quality: { edge: 0.8, overdoneEnd: 0.2, burntMax: 0.15, monolith: 0.02 },
};

export const BALANCE = freeze({
    album: {
        favoritesPerVariant: 12,
        cardBytes: 4096,
        labelChars: 80,
        tagsPerComponent: 48,
    },
    fryer: {
        ...heatTiming,
        tMax: 16,             // время, к которому шкала доходит до 1
        clump: {
            first: [3, 3.8],  // момент первого комка, с
            second: [6.2, 7], // момент второго комка, с
            ttl: 2.5,         // сколько можно встряхнуть, с
            spread: 0.7,      // ширина диапазона момента комка при задании через atProgress, с
            gap: 0.2,         // комок появляется не позже начала окна минус gap
            penalty: 0.15,    // штраф к качеству за каждый невстряхнутый комок
        },
        splashCount: 5,
        splashSpan: [1.5, 13],
    },
    heat: {
        ...heatTiming,
        tMax: 20,
        stirCalmSec: 2,
        foamLeadSec: 0.65,
        glowLeadSec: 2,
    },
    pot: {
        skim: {
            startProgress: 0.3,    // доля времени до начала золотого окна
            stopProgress: 0.8,
            intervalSec: 1.65,
            limit: 3,
            overflowSec: 3,       // столько пена держится у предела перед переливом
            penalty: 0.12,        // за каждый оставленный островок
            overflowPenalty: 0.2,
            catchRadiusPx: 11,
        },
        chickenBrothSec: 12,
    },
    oven: {
        ...heatTiming,
        center: 12,
        centerJitter: 0.6,
        window: 3,
        tMax: 20,
        rotateUntilProgress: 0.88,
        unevenPenalty: 0.22,
        hotSideRate: 1.85,
        trayTravelPx: 28,
        rotateTravelPx: 24,
        resultSec: 2.2,
    },
    dose: {
        minDoses: 1,
        maxDoses: 3,
        slowAt: 0.78,              // доля целевого объёма, когда струя слабеет
        slowRate: 0.55,
        dripSec: 0.32,
        lowBelow: 0.88,
        exactThrough: 1.12,
        overFrom: 1.35,
        capacity: 1.65,
        buttonTilt: 0.65,
        fastTilt: 0.78,
        fastShare: 0.25,
        quality: { low: 0.5, exact: 1, high: 0.72, overflow: 0.32 },
        sources: {
            kvass: { vessel: 'okroshka', doses: 1, perSec: 0.9 },
            kefir: { vessel: 'okroshka', doses: 1, perSec: 0.85 },
            mineral_water: { vessel: 'okroshka', doses: 1, perSec: 1 },
            milk: { vessel: 'pot', doses: 2, perSec: 0.78 },
            semolina: { vessel: 'pot', doses: 3, perSec: 0.84 },
            batter: { vessel: 'pan', doses: 2, perSec: 0.87 },
            sugar: { vessel: 'pot', doses: 1, perSec: 0.84 },
            water: { vessel: 'glass', doses: 2, perSec: 0.95 },
            syrup: { vessel: 'glass', doses: 2, perSec: 0.72 },
            chocolate: { vessel: 'trifle', doses: 2, perSec: 0.72 },
            milkshake: { vessel: 'glass', doses: 1, perSec: 0.72 },
            red_wine: { vessel: 'mulled_pot', doses: 1, perSec: 0.84 },
            mulled_ladle: { vessel: 'mulled_mug', doses: 1, perSec: 0.78 },
            fondant_batter: { vessel: 'fondant_form', doses: 1, perSec: 0.84 },
            latte_milk: { vessel: 'latte_cup', doses: 1, perSec: 0.78 },
            coffee: { vessel: 'tiramisu', doses: 1, perSec: 0.78 },
            soy_sauce: { vessel: 'wok', doses: 1, perSec: 0.8 },
            ramen_broth: { vessel: 'ramen', doses: 1, perSec: 0.72 },
            punch: { vessel: 'mug', doses: 2, perSec: 0.86 },
            peas: { vessel: 'olivier', doses: 1, perSec: 0.85 },
            mayonnaise: { vessel: 'olivier', doses: 1, perSec: 0.78 },
            pancake_batter: { vessel: 'pan', doses: 1, perSec: 0.87 },
            sushi_rice: { vessel: 'rice_bowl', doses: 1, perSec: 0.84 },
            caesar_dressing: { vessel: 'caesar', doses: 1, perSec: 0.78 },
            mash_milk: { vessel: 'mash', doses: 1, perSec: 0.78 },
            donut_glaze: { vessel: 'doughnuts', doses: 1, perSec: 0.75 },
            waffle_batter: { vessel: 'waffle_iron', doses: 1, perSec: 0.84 },
            cupcake_batter: { vessel: 'cupcake_tin', doses: 1, perSec: 0.84 },
            buttercream: { vessel: 'cupcakes', doses: 1, perSec: 0.75 },
            maple: { vessel: 'pancakes', doses: 1, perSec: 0.72 },
        },
        tiltTravelPx: 42,          // ход пальца для полного наклона
        tiltDeadZonePx: 4,
        resultSec: 2.2,
    },
    moonPorridge: { targetSec: 10, windowSec: 3, passes: 4, waxingAt: 0.45 },
    latte: { extraFoamPasses: 2, coarseQuality: 0.65 },
    cookieTrifle: { whipPasses: 5, wrongOrderQuality: 0.45 },
    porridge: { extraPasses: 2, hotMilkSec: 7, hotMilkWindowSec: 3 },
    blini: { sideTargetSec: [6, 4.5], windowSec: 2.5 },
    cookies: { targetSec: 10 },
    mashedPotatoes: { pot: { targetSec: 8, windowSec: 3 }, pan: { sideTargetSec: [7, 6], windowSec: 2.5 }, glueyPasses: 3, flawedQuality: 0.58 },
    vareniki: { pot: { targetSec: 8, windowSec: 2.7 }, splitQuality: 0.55 },
    doughnuts: { fryer: { targetSec: 9, windowSec: 2.5 }, flipAt: 0.5, flipHalfWindowSec: 1.4, greasyQuality: 0.55 },
    waffles: { targetSec: 8, windowSec: 2.5 },
    cupcakes: { targetSec: 10, rotateAt: 0.52, collapsedQuality: 0.58 },
    rolls: { pot: { targetSec: 9, windowSec: 3 }, looseQuality: 0.6 },
    carbonara: {
        pot: { targetSec: 9, windowSec: 3 },
        pan: { sideTargetSec: [5, 4], windowSec: 2.5 },
        curdleAtSec: 1.8,
        qualityCap: { dry: 0.65, creamy: 1, curdled: 0.46, burnt_bacon: 0.36 },
    },
    caesar: {
        chicken: { sideTargetSec: [6, 5], windowSec: 2.5 },
        shrimp: { sideTargetSec: [4, 3.5], windowSec: 2.5 },
        croutons: { sideTargetSec: [5], windowSec: 2.5, turns: 0 },
        qualityCap: { dry_chicken: 0.6, juicy: 1, wilted: 0.54, burnt_croutons: 0.38 },
    },
    friedPotatoes: { pan: { sideTargetSec: [5, 5, 4], windowSec: 2.5, turns: 2 } },
    sundae: { meltSec: 18, meltQuality: 0.6 },
    khachapuri: { presses: 3, targetSec: 11, rotateAt: 0.5 },
    pizza: { targetSec: 12, rotateAt: 0.52 },
    burger: { pan: { sideTargetSec: [8, 7], windowSec: 2.5 }, wrongOrderQuality: 0.42, juicyWindowSec: 0.45 },
    olivier: { pot: { targetSec: 10, windowSec: 3 }, qualityCap: { dry: 0.65, balanced: 1, drowned: 0.55, undercooked: 0.43 } },
    cocoa: { pot: { targetSec: 7, windowSec: 3 }, qualityCap: { pale: 0.65, overdone: 0.55, burnt: 0.3 } },
    shawarma: { presses: 3 },
    tacos: { pan: { sideTargetSec: [4, 3.5], windowSec: 2.5 }, shellPan: { sideTargetSec: [2.8, 2.4], windowSec: 1.6 } },
    steak: { pan: { sideTargetSec: [6, 5], windowSec: 2.5 }, vegetablesPan: { sideTargetSec: [3.2, 2.6], windowSec: 1.8 } },
    gnomePockets: { pan: { sideTargetSec: [5, 4], windowSec: 2.2 }, presses: 3 },
    chebureki: { pan: { sideTargetSec: [6, 5], windowSec: 2.5 }, presses: 3 },
    shashlik: { pan: { sideTargetSec: [7, 6], windowSec: 2.5 }, presses: 3 },
    wok: { pan: { sideTargetSec: [4, 4], windowSec: 2.4 } },
    pilaf: { pan: { sideTargetSec: [6, 5], windowSec: 2.5 }, pot: { targetSec: 12, windowSec: 3 } },
    ramen: { pot: { targetSec: 8, windowSec: 3 } },
    pancakes: { pan: { sideTargetSec: [7, 5], windowSec: 2.5 }, bubbleLeadSec: 0.6, rubberyQuality: 0.55 },
    lemonade: { passes: 4, qualityCap: { sour: 0.65, balanced: 1, sweet: 0.65, diluted: 0.55 } },
    dragonPunch: { targetSec: 9, windowSec: 2.8, flareSec: 0.8 },
    pelmeni: { targetSec: 10, windowSec: 3, riseSec: 1.2 },
    syrniki: { sideTargetSec: [7, 6], windowSec: 2.5 },
    shape: {
        defaultPresses: 3,
        minPresses: 2,
        maxPresses: 4,
        thickness: 0.45,
        elasticity: 0.85,
        pressPerSec: 0.9,
        dragPerPx: 0.012,
        pressLimit: 1.55,
        evenMin: 0.86,
        evenMax: 1.13,
        overMin: 1.24,
        underMax: 0.61,
        qualityCap: { even: 1, crooked: 0.78, overpressed: 0.56, underpressed: 0.4 },
        resultSec: 2.2,
    },
    cut: {
        capture: 10, tapCapture: 12, minCoverage: 0.6, maxAngle: 25,
        minPiece: 1, gap: 8, splitSec: 0.15, autoQuality: 0.8,
        even: 0.85, rustic: 0.5, impactSec: 0.25, visibleOffsetPx: 4,
    },
    mix: {
        defaultPasses: 4,
        targetUniformity: 0.8,
        passTravelPx: 24,
        reversalPx: 6,
        clumpRadiusPx: 9,
        plainPass: 0.65,
        rushSpeedPxSec: 65,
        burstSpeedPxSec: 125,
        burstTravelPx: 12,
        splashPenalty: 0.04,
        maxSplashPenalty: 0.16,
        splashSec: 0.45,
        resultSec: 2.2,
    },
    assemble: {
        icingCellPx: 5,
        icingFloodSamples: 9,
        icingFloodQuality: 0.65,
        icingMissingQuality: 0.55,
        autoQuality: 0.85,
        messyQuality: 0.55,
    },
    turn: {
        targetJitterSec: 0.45,
        heldHeatRate: 0.05,
        warningSec: 1.5,
        overdoneSec: 2,
        autoRemoveSec: 5,
        flightSec: 0.55,
        shellFlashSec: 0.2,
        sparkSec: 1.4,
        resultSec: 2.2,
        quality: { paleMin: 0.12, paleMax: 0.52, goldenEdge: 0.8, overdoneEnd: 0.24, burnt: 0.1 },
    },
    gesture: {
        pot: {
            snapPx: 17,
            removePx: 30,
            stirRadiusMin: 0.32,
            stirSweepDeg: 270,
            stirMaxArcDeg: 100,
            stirExitRadius: 1.25,
            stirExitTravelPx: 24,
        },
        pan: {
            flickTravelPx: 23,
            flickSpeedPxSec: 150,
            flickAngleDeg: 33,
            flickWindowSec: 0.16,
            strongTravelPx: 44,
            strongSpeedPxSec: 430,
            removeTravelPx: 26,
        },
        travelPx: 32,       // ход корзины вверх-вниз, логические px (глубина 0..1)
        lowerAt: 0.5,       // глубина, с которой начинается жарка / доезжает вниз
        liftBelow: 0.3,     // отпустил выше этого — «Вытащить»
        topAt: 0.03,        // довёл до верха — «Вытащить» сразу
        maxDx: 12,          // боковое смещение корзины, логические px
        turnMinPx: 6,       // минимальный ход между разворотами
        shakeTurns: 3,      // разворотов для shake
        overTurns: 7,       // разворотов для перебора (escaped)
        window: 1,          // окно подсчёта разворотов, с
        shakeDepth: 0.6,    // тряска засчитывается, если корзина не выше
        settleSpeed: 6,     // доезд по глубине после отпускания, глубина/с
        springK: 160, springC: 14, // возврат в центр по горизонтали
    },
    score: { wT: 75, wR: 20, wP: 5, criticalCap: 40, extraPenalty: 5, maxPenalty: 10 },
    recipe: {
        ordinarySec: 180,
        shelfCapacity: 11,
        additionQualityWeight: 0.25,
        cutStrokeSec: 2,
        mixPassSec: 3,
        platePortionSec: 3,
        actionSec: 1,
        maxPanSideSec: 60,
        maxHeatWindowSec: 12,
        maxPanTurns: 4,
        maxMixPasses: 24,
        maxFryerEvents: 2,
    },
    restaurant: { waitingLimit: 5, maxPortions: 4, recipientChars: 40, noteWeight: 1 },
    ui: { dtMax: 0.1, tapPx: 10, cutResultSec: 2.2, portionResultSec: 0.4 },
});
