// Все числа игры в одном месте.
const freeze = o => { Object.values(o).forEach(v => v && typeof v === 'object' && freeze(v)); return Object.freeze(o); };

export const BALANCE = freeze({
    fryer: {
        center: 9,            // центр золотого окна, с после опускания
        centerJitter: 1,      // разброс центра по seed, ±с
        window: 2.5,          // ширина золотого окна, с
        tMax: 16,             // время, к которому шкала доходит до 1
        overdoneSpan: 2,      // сколько после окна длится «пережарена», с
        autoLiftAfter: 5,     // после конца окна автоподъём (монолит), с
        rawUntil: 0.3,        // доля времени до окна, пока порция ещё «сырая»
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
        quality: {
            edge: 0.8,        // качество на краях окна (в центре 1)
            overdoneEnd: 0.2, // качество в конце «пережарена»
            burntMax: 0.15,   // потолок для угля
            monolith: 0.02,
        },
    },
    cut: {
        capture: 10, tapCapture: 12, minCoverage: 0.6, maxAngle: 25,
        minPiece: 1, gap: 8, splitSec: 0.15, autoQuality: 0.8,
        even: 0.85, rustic: 0.5, impactSec: 0.25,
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
        autoQuality: 0.85,
        messyQuality: 0.55,
        clearanceX: 18,     // горизонтальный зазор между центрами порций, логические px
        clearanceY: 16,     // вертикальный зазор между центрами порций, логические px
    },
    turn: {
        targetJitterSec: 0.45,
        heldHeatRate: 0.05,
        warningSec: 1.5,
        overdoneSec: 2,
        autoRemoveSec: 5,
        flightSec: 0.55,
        resultSec: 2.2,
        quality: { paleMin: 0.12, paleMax: 0.52, goldenEdge: 0.8, overdoneEnd: 0.24, burnt: 0.1 },
    },
    gesture: {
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
    ui: { dtMax: 0.1, tapPx: 10, finaleSec: 3, cutResultSec: 2.2 },
});
