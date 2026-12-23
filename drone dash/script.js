const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const hud = document.getElementById("hud");
const scoreValue = document.getElementById("score-value");
const ringsValue = document.getElementById("rings-value");
const timerValue = document.getElementById("timer-value");
const batteryValue = document.getElementById("battery-value");
const batteryFill = document.getElementById("battery-fill");
const batteryMeter = document.querySelector(".battery-meter");
const batteryStat = document.querySelector(".battery-stat");
const batteryWarning = document.getElementById("battery-warning");
const objectiveValue = document.getElementById("objective-value");
const objectiveLevelLabel = document.getElementById("objective-level-label");
const bonusValue = document.getElementById("bonus-value");
const powerupHud = document.getElementById("powerup-hud");
const powerupStatusValue = document.getElementById("powerup-status-value");
const levelCompleteScreen = document.getElementById("level-complete-screen");
const completionLevelLabel = document.getElementById("completion-level-label");
const completionTitle = document.getElementById("level-complete-title");
const completionMessage = document.getElementById("completion-message");
const finalScoreLabel = document.getElementById("final-score-label");
const finalScoreValue = document.getElementById("final-score-value");
const finalRingsValue = document.getElementById("final-rings-value");
const finalTimeValue = document.getElementById("final-time-value");
const finalBatteryValue = document.getElementById("final-battery-value");
const nextLevelButton = document.getElementById("next-level-button");
const nextLevelStatus = document.getElementById("next-level-status");

let width = 0;
let height = 0;
let pixelRatio = 1;
let gameStarted = false;
let elapsedTime = 0;
let previousTimestamp = 0;
let missionElapsedTime = 0;

const stars = [];
const skyline = [];
const rings = [];
const rechargeItems = [];
const powerups = [];
const collectionBursts = [];
const obstacles = [];
const impactBursts = [];
const activeKeys = new Set();
let score = 0;
let collectedRings = 0;
let batteryPercent = 100;
let ringsInitialized = false;
let rechargeItemsInitialized = false;
let rechargeCount = 0;
let speedBoostRemaining = 0;
let shieldRemaining = 0;
let powerupMessageRemaining = 0;
let powerupMessage = "";
let obstaclesInitialized = false;
let collisionCount = 0;
let collisionCooldown = 0;
let impactFlash = 0;
let finishUnlocked = false;
let levelCompleted = false;
let level3Unlocked = false;
let level4Unlocked = false;
let level5Unlocked = false;
let allRingsBonusAwarded = false;
let currentLevel = 1;
let levelRingTarget = 3;
const finishPoint = {
  x: 0,
  y: 0,
  radius: 34,
};

const levelConfigs = {
  1: {
    ringTarget: 3,
    finishRatio: { x: 0.88, y: 0.72 },
    ringPositions: null,
    obstacles: null,
  },
  2: {
    ringTarget: 5,
    finishRatio: { x: 0.89, y: 0.19 },
    ringPositions: [
      { x: 0.12, y: 0.22 },
      { x: 0.34, y: 0.48 },
      { x: 0.57, y: 0.17 },
      { x: 0.78, y: 0.68 },
      { x: 0.88, y: 0.38 },
    ],
    obstacles: [
      {
        type: "wall",
        xRatio: 0.27,
        yRatio: 0.14,
        widthRatio: 0.025,
        heightRatio: 0.35,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.53,
        yRatio: 0.52,
        widthRatio: 0.17,
        heightRatio: 0.026,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.69,
        yRatio: 0.28,
        widthRatio: 0.025,
        heightRatio: 0.28,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "barrier",
        xRatio: 0.42,
        yRatio: 0.43,
        widthRatio: 0.022,
        heightRatio: 0.22,
        axis: "y",
        travelRatio: 0.17,
        speed: 1.25,
        phase: 0.25,
      },
      {
        type: "barrier",
        xRatio: 0.79,
        yRatio: 0.69,
        widthRatio: 0.17,
        heightRatio: 0.022,
        axis: "x",
        travelRatio: 0.14,
        speed: 1.1,
        phase: 1.7,
      },
      {
        type: "barrier",
        xRatio: 0.18,
        yRatio: 0.78,
        widthRatio: 0.19,
        heightRatio: 0.022,
        axis: "x",
        travelRatio: 0.11,
        speed: 1.35,
        phase: 2.4,
      },
      {
        type: "barrier",
        xRatio: 0.59,
        yRatio: 0.25,
        widthRatio: 0.022,
        heightRatio: 0.17,
        axis: "y",
        travelRatio: 0.12,
        speed: 1.55,
        phase: 3.2,
      },
      {
        type: "barrier",
        xRatio: 0.35,
        yRatio: 0.63,
        widthRatio: 0.16,
        heightRatio: 0.022,
        axis: "x",
        travelRatio: 0.16,
        speed: 1.45,
        phase: 0.9,
      },
    ],
  },
  3: {
    ringTarget: 7,
    finishRatio: { x: 0.91, y: 0.78 },
    ringPositions: [
      { x: 0.12, y: 0.24 },
      { x: 0.31, y: 0.15 },
      { x: 0.49, y: 0.34 },
      { x: 0.69, y: 0.16 },
      { x: 0.85, y: 0.42 },
      { x: 0.66, y: 0.68 },
      { x: 0.38, y: 0.77 },
    ],
    powerups: [
      { type: "speed", x: 0.18, y: 0.42 },
      { type: "battery", x: 0.58, y: 0.74 },
      { type: "shield", x: 0.81, y: 0.28 },
    ],
    obstacles: [
      {
        type: "wall",
        xRatio: 0.21,
        yRatio: 0.14,
        widthRatio: 0.022,
        heightRatio: 0.34,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.43,
        yRatio: 0.49,
        widthRatio: 0.19,
        heightRatio: 0.022,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.76,
        yRatio: 0.18,
        widthRatio: 0.022,
        heightRatio: 0.31,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.57,
        yRatio: 0.72,
        widthRatio: 0.17,
        heightRatio: 0.022,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "barrier",
        xRatio: 0.35,
        yRatio: 0.31,
        widthRatio: 0.018,
        heightRatio: 0.21,
        axis: "y",
        travelRatio: 0.19,
        speed: 1.7,
        phase: 0.2,
      },
      {
        type: "barrier",
        xRatio: 0.61,
        yRatio: 0.34,
        widthRatio: 0.16,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.18,
        speed: 2.1,
        phase: 1.3,
      },
      {
        type: "barrier",
        xRatio: 0.83,
        yRatio: 0.62,
        widthRatio: 0.018,
        heightRatio: 0.19,
        axis: "y",
        travelRatio: 0.18,
        speed: 1.9,
        phase: 2.2,
      },
      {
        type: "barrier",
        xRatio: 0.21,
        yRatio: 0.66,
        widthRatio: 0.17,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.15,
        speed: 1.75,
        phase: 3.1,
      },
      {
        type: "barrier",
        xRatio: 0.51,
        yRatio: 0.18,
        widthRatio: 0.018,
        heightRatio: 0.19,
        axis: "y",
        travelRatio: 0.15,
        speed: 2.05,
        phase: 4.1,
      },
      {
        type: "barrier",
        xRatio: 0.47,
        yRatio: 0.85,
        widthRatio: 0.18,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.16,
        speed: 1.95,
        phase: 0.8,
      },
      {
        type: "rotating",
        xRatio: 0.31,
        yRatio: 0.52,
        widthRatio: 0.16,
        heightRatio: 0.022,
        rotationSpeed: 1.55,
        phase: 0.4,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.72,
        yRatio: 0.49,
        widthRatio: 0.14,
        heightRatio: 0.022,
        rotationSpeed: -1.2,
        phase: 1.7,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "platform",
        xRatio: 0.23,
        yRatio: 0.42,
        widthRatio: 0.14,
        heightRatio: 0.022,
        axis: "x",
        travelRatio: 0.12,
        speed: 1.15,
        phase: 0.7,
      },
      {
        type: "platform",
        xRatio: 0.78,
        yRatio: 0.72,
        widthRatio: 0.12,
        heightRatio: 0.022,
        axis: "y",
        travelRatio: 0.13,
        speed: 1.35,
        phase: 2.1,
      },
    ],
  },
  4: {
    ringTarget: 9,
    finishRatio: { x: 0.92, y: 0.13 },
    ringPositions: [
      { x: 0.1, y: 0.18 },
      { x: 0.26, y: 0.36 },
      { x: 0.4, y: 0.18 },
      { x: 0.54, y: 0.36 },
      { x: 0.69, y: 0.17 },
      { x: 0.84, y: 0.35 },
      { x: 0.76, y: 0.55 },
      { x: 0.58, y: 0.7 },
      { x: 0.28, y: 0.72 },
    ],
    obstacles: [
      {
        type: "wall",
        xRatio: 0.18,
        yRatio: 0.2,
        widthRatio: 0.022,
        heightRatio: 0.27,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.37,
        yRatio: 0.5,
        widthRatio: 0.18,
        heightRatio: 0.022,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.61,
        yRatio: 0.18,
        widthRatio: 0.022,
        heightRatio: 0.3,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.82,
        yRatio: 0.52,
        widthRatio: 0.022,
        heightRatio: 0.28,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "barrier",
        xRatio: 0.28,
        yRatio: 0.38,
        widthRatio: 0.16,
        heightRatio: 0.018,
        axis: "y",
        travelRatio: 0.15,
        speed: 3.1,
        phase: 0.3,
      },
      {
        type: "barrier",
        xRatio: 0.51,
        yRatio: 0.3,
        widthRatio: 0.2,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.16,
        speed: 3,
        phase: 1.1,
      },
      {
        type: "barrier",
        xRatio: 0.74,
        yRatio: 0.32,
        widthRatio: 0.018,
        heightRatio: 0.2,
        axis: "y",
        travelRatio: 0.18,
        speed: 3.25,
        phase: 2.2,
      },
      {
        type: "barrier",
        xRatio: 0.15,
        yRatio: 0.75,
        widthRatio: 0.19,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.15,
        speed: 3.15,
        phase: 0.6,
      },
      {
        type: "barrier",
        xRatio: 0.49,
        yRatio: 0.68,
        widthRatio: 0.018,
        heightRatio: 0.18,
        axis: "y",
        travelRatio: 0.13,
        speed: 3.4,
        phase: 1.8,
      },
      {
        type: "barrier",
        xRatio: 0.83,
        yRatio: 0.22,
        widthRatio: 0.12,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.11,
        speed: 3.5,
        phase: 3.2,
      },
      {
        type: "barrier",
        xRatio: 0.32,
        yRatio: 0.86,
        widthRatio: 0.19,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.13,
        speed: 3.05,
        phase: 4.1,
      },
      {
        type: "barrier",
        xRatio: 0.65,
        yRatio: 0.84,
        widthRatio: 0.018,
        heightRatio: 0.15,
        axis: "y",
        travelRatio: 0.11,
        speed: 3.3,
        phase: 2.8,
      },
      {
        type: "rotating",
        xRatio: 0.27,
        yRatio: 0.55,
        widthRatio: 0.17,
        heightRatio: 0.018,
        rotationSpeed: 2.6,
        phase: 0.4,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.55,
        yRatio: 0.55,
        widthRatio: 0.18,
        heightRatio: 0.018,
        rotationSpeed: -2.4,
        phase: 1.5,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.78,
        yRatio: 0.78,
        widthRatio: 0.15,
        heightRatio: 0.018,
        rotationSpeed: 2.8,
        phase: 2.4,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "platform",
        xRatio: 0.1,
        yRatio: 0.48,
        widthRatio: 0.14,
        heightRatio: 0.02,
        axis: "y",
        travelRatio: 0.14,
        speed: 2.2,
        phase: 0.8,
      },
      {
        type: "platform",
        xRatio: 0.45,
        yRatio: 0.24,
        widthRatio: 0.15,
        heightRatio: 0.02,
        axis: "x",
        travelRatio: 0.12,
        speed: 2.1,
        phase: 2.6,
      },
      {
        type: "platform",
        xRatio: 0.7,
        yRatio: 0.48,
        widthRatio: 0.14,
        heightRatio: 0.02,
        axis: "y",
        travelRatio: 0.13,
        speed: 2.3,
        phase: 3.7,
      },
      {
        type: "barrier",
        xRatio: 0.45,
        yRatio: 0.46,
        widthRatio: 0.18,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.17,
        speed: 3.6,
        phase: 0.5,
      },
      {
        type: "barrier",
        xRatio: 0.9,
        yRatio: 0.62,
        widthRatio: 0.018,
        heightRatio: 0.18,
        axis: "y",
        travelRatio: 0.16,
        speed: 3.8,
        phase: 1.2,
      },
    ],
  },
  5: {
    ringTarget: 14,
    startingBattery: 68,
    batteryDrainRate: 0.45,
    rechargeAmount: 18,
    finishRatio: { x: 0.94, y: 0.12 },
    ringPositions: [
      { x: 0.08, y: 0.16 },
      { x: 0.24, y: 0.3 },
      { x: 0.36, y: 0.15 },
      { x: 0.48, y: 0.3 },
      { x: 0.58, y: 0.15 },
      { x: 0.7, y: 0.31 },
      { x: 0.82, y: 0.16 },
      { x: 0.91, y: 0.33 },
      { x: 0.8, y: 0.48 },
      { x: 0.68, y: 0.37 },
      { x: 0.52, y: 0.52 },
      { x: 0.47, y: 0.68 },
      { x: 0.72, y: 0.65 },
      { x: 0.83, y: 0.25 },
    ],
    obstacles: [
      {
        type: "wall",
        xRatio: 0.18,
        yRatio: 0.12,
        widthRatio: 0.022,
        heightRatio: 0.22,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.4,
        yRatio: 0.4,
        widthRatio: 0.16,
        heightRatio: 0.018,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.62,
        yRatio: 0.12,
        widthRatio: 0.022,
        heightRatio: 0.25,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.84,
        yRatio: 0.48,
        widthRatio: 0.022,
        heightRatio: 0.2,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "wall",
        xRatio: 0.25,
        yRatio: 0.62,
        widthRatio: 0.16,
        heightRatio: 0.018,
        speed: 0,
        phase: 0,
        travelRatio: 0,
      },
      {
        type: "barrier",
        xRatio: 0.28,
        yRatio: 0.25,
        widthRatio: 0.14,
        heightRatio: 0.016,
        axis: "y",
        travelRatio: 0.15,
        speed: 4.1,
        phase: 0.3,
      },
      {
        type: "barrier",
        xRatio: 0.5,
        yRatio: 0.36,
        widthRatio: 0.18,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.16,
        speed: 4.2,
        phase: 1.1,
      },
      {
        type: "barrier",
        xRatio: 0.77,
        yRatio: 0.31,
        widthRatio: 0.016,
        heightRatio: 0.18,
        axis: "y",
        travelRatio: 0.17,
        speed: 4.4,
        phase: 2.2,
      },
      {
        type: "barrier",
        xRatio: 0.12,
        yRatio: 0.5,
        widthRatio: 0.17,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.14,
        speed: 4,
        phase: 0.6,
      },
      {
        type: "barrier",
        xRatio: 0.35,
        yRatio: 0.58,
        widthRatio: 0.17,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.16,
        speed: 4.3,
        phase: 1.8,
      },
      {
        type: "barrier",
        xRatio: 0.63,
        yRatio: 0.72,
        widthRatio: 0.016,
        heightRatio: 0.17,
        axis: "y",
        travelRatio: 0.13,
        speed: 4.5,
        phase: 2.7,
      },
      {
        type: "barrier",
        xRatio: 0.9,
        yRatio: 0.62,
        widthRatio: 0.016,
        heightRatio: 0.15,
        axis: "y",
        travelRatio: 0.15,
        speed: 4.6,
        phase: 3.2,
      },
      {
        type: "barrier",
        xRatio: 0.23,
        yRatio: 0.82,
        widthRatio: 0.18,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.14,
        speed: 4.2,
        phase: 0.8,
      },
      {
        type: "barrier",
        xRatio: 0.48,
        yRatio: 0.82,
        widthRatio: 0.16,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.16,
        speed: 4.5,
        phase: 2.4,
      },
      {
        type: "barrier",
        xRatio: 0.74,
        yRatio: 0.82,
        widthRatio: 0.18,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.14,
        speed: 4.3,
        phase: 4.1,
      },
      {
        type: "rotating",
        xRatio: 0.26,
        yRatio: 0.45,
        widthRatio: 0.18,
        heightRatio: 0.016,
        rotationSpeed: 3.1,
        phase: 0.4,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.42,
        yRatio: 0.72,
        widthRatio: 0.19,
        heightRatio: 0.016,
        rotationSpeed: -3.3,
        phase: 1.5,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.72,
        yRatio: 0.54,
        widthRatio: 0.16,
        heightRatio: 0.016,
        rotationSpeed: 3.5,
        phase: 2.4,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.88,
        yRatio: 0.75,
        widthRatio: 0.17,
        heightRatio: 0.016,
        rotationSpeed: -3.2,
        phase: 0.9,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "platform",
        xRatio: 0.14,
        yRatio: 0.39,
        widthRatio: 0.14,
        heightRatio: 0.018,
        axis: "y",
        travelRatio: 0.12,
        speed: 3,
        phase: 0.8,
      },
      {
        type: "platform",
        xRatio: 0.38,
        yRatio: 0.24,
        widthRatio: 0.13,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.1,
        speed: 2.8,
        phase: 2.6,
      },
      {
        type: "platform",
        xRatio: 0.58,
        yRatio: 0.44,
        widthRatio: 0.14,
        heightRatio: 0.018,
        axis: "y",
        travelRatio: 0.13,
        speed: 3.1,
        phase: 3.7,
      },
      {
        type: "platform",
        xRatio: 0.78,
        yRatio: 0.38,
        widthRatio: 0.14,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.11,
        speed: 2.9,
        phase: 1.2,
      },
      {
        type: "platform",
        xRatio: 0.65,
        yRatio: 0.92,
        widthRatio: 0.15,
        heightRatio: 0.018,
        axis: "x",
        travelRatio: 0.12,
        speed: 3.2,
        phase: 3.4,
      },
      {
        type: "barrier",
        xRatio: 0.31,
        yRatio: 0.68,
        widthRatio: 0.18,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.13,
        speed: 4.9,
        phase: 1.2,
      },
      {
        type: "barrier",
        xRatio: 0.45,
        yRatio: 0.44,
        widthRatio: 0.016,
        heightRatio: 0.18,
        axis: "y",
        travelRatio: 0.14,
        speed: 5,
        phase: 2.1,
      },
      {
        type: "barrier",
        xRatio: 0.66,
        yRatio: 0.55,
        widthRatio: 0.18,
        heightRatio: 0.016,
        axis: "x",
        travelRatio: 0.14,
        speed: 5.2,
        phase: 3.3,
      },
      {
        type: "barrier",
        xRatio: 0.94,
        yRatio: 0.44,
        widthRatio: 0.016,
        heightRatio: 0.18,
        axis: "y",
        travelRatio: 0.12,
        speed: 5.1,
        phase: 0.7,
      },
      {
        type: "rotating",
        xRatio: 0.36,
        yRatio: 0.63,
        widthRatio: 0.17,
        heightRatio: 0.016,
        rotationSpeed: 3.8,
        phase: 0.6,
        speed: 0,
        travelRatio: 0,
      },
      {
        type: "rotating",
        xRatio: 0.82,
        yRatio: 0.59,
        widthRatio: 0.18,
        heightRatio: 0.016,
        rotationSpeed: -3.7,
        phase: 2.8,
        speed: 0,
        travelRatio: 0,
      },
    ],
  },
};
const drone = {
  x: 0,
  y: 0,
  velocityX: 0,
  velocityY: 0,
  tilt: 0,
  rotorPhase: 0,
  scale: 1,
  initialized: false,
};

const movementKeys = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "KeyA",
  "KeyD",
  "KeyW",
  "KeyS",
]);

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const previousWidth = width;
  const previousHeight = height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  createStars();
  createSkyline();

  if (!drone.initialized) {
    drone.x = width * 0.5;
    drone.y = height * 0.52;
    drone.initialized = true;
  } else if (previousWidth > 0 && previousHeight > 0) {
    drone.x = (drone.x / previousWidth) * width;
    drone.y = (drone.y / previousHeight) * height;
  }

  drone.scale = Math.max(
    0.72,
    Math.min(1.05, Math.min(width / 900, height / 700)),
  );
  clampDronePosition();
  resizeRings();
  resizeRechargeItems();
  resizePowerups();
  resizeObstacles();
  resizeFinishPoint();
}

function createStars() {
  stars.length = 0;
  const starCount = Math.max(45, Math.round((width * height) / 9000));

  for (let index = 0; index < starCount; index += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.68,
      radius: randomBetween(0.35, 1.35),
      alpha: randomBetween(0.15, 0.72),
      speed: randomBetween(2, 10),
    });
  }
}

function createSkyline() {
  skyline.length = 0;
  let x = -20;

  while (x < width + 60) {
    const buildingWidth = randomBetween(38, 92);
    skyline.push({
      x,
      width: buildingWidth,
      height: randomBetween(height * 0.09, height * 0.27),
      antenna: Math.random() > 0.72,
      litWindows: Math.floor(randomBetween(2, 8)),
    });
    x += buildingWidth + randomBetween(3, 12);
  }
}

function createRings() {
  rings.length = 0;
  const ringCount = Math.max(3, Math.min(5, Math.round(width / 260)));

  for (let index = 0; index < ringCount; index += 1) {
    rings.push({
      x: randomBetween(width * 0.18, width * 0.82),
      y: randomBetween(height * 0.18, height * 0.72),
      radius: 52,
      phase: randomBetween(0, Math.PI * 2),
      active: true,
      respawnTimer: 0,
    });
  }

  ringsInitialized = true;
}

function configureLevelRings() {
  const config = levelConfigs[currentLevel];
  rings.length = 0;

  if (config.ringPositions) {
    for (const [index, position] of config.ringPositions.entries()) {
      rings.push({
        x: width * position.x,
        y: height * position.y,
        radius: currentLevel === 5 ? 32 : currentLevel === 4 ? 42 : 52,
        phase: randomBetween(0, Math.PI * 2),
        active: true,
        respawnTimer: 0,
        challengeIndex: index,
      });
    }
  } else {
    createRings();
  }

  ringsInitialized = true;
}

function resizeRings() {
  if (!ringsInitialized) {
    createRings();
    return;
  }

  const previousWidth = rings._previousWidth || width;
  const previousHeight = rings._previousHeight || height;

  for (const ring of rings) {
    ring.x = (ring.x / previousWidth) * width;
    ring.y = (ring.y / previousHeight) * height;
  }

  rings._previousWidth = width;
  rings._previousHeight = height;
}

function createRechargeItems() {
  rechargeItems.push(
    {
      xRatio: 0.18,
      yRatio: 0.68,
      phase: 0.2,
      active: true,
      respawnTimer: 0,
    },
    {
      xRatio: 0.78,
      yRatio: 0.22,
      phase: 1.8,
      active: true,
      respawnTimer: 0,
    },
    {
      xRatio: 0.82,
      yRatio: 0.76,
      phase: 3.1,
      active: true,
      respawnTimer: 0,
    },
  );
  rechargeItemsInitialized = true;
}

function resizeRechargeItems() {
  if (!rechargeItemsInitialized) {
    createRechargeItems();
  }

  for (const item of rechargeItems) {
    item.x = width * item.xRatio;
    item.y = height * item.yRatio;
  }
}

function configureLevelPowerups() {
  powerups.length = 0;
  const powerupConfigs = levelConfigs[currentLevel].powerups;

  if (!powerupConfigs) {
    return;
  }

  for (const [index, config] of powerupConfigs.entries()) {
    powerups.push({
      type: config.type,
      xRatio: config.x,
      yRatio: config.y,
      x: width * config.x,
      y: height * config.y,
      phase: index * 2.1,
      active: true,
      respawnTimer: 0,
    });
  }
}

function resizePowerups() {
  for (const powerup of powerups) {
    powerup.x = width * powerup.xRatio;
    powerup.y = height * powerup.yRatio;
  }
}

function createObstacles() {
  obstacles.push(
    {
      type: "wall",
      xRatio: 0.34,
      yRatio: 0.18,
      widthRatio: 0.027,
      heightRatio: 0.34,
      speed: 0,
      phase: 0,
      travelRatio: 0,
    },
    {
      type: "wall",
      xRatio: 0.57,
      yRatio: 0.62,
      widthRatio: 0.19,
      heightRatio: 0.028,
      speed: 0,
      phase: 0,
      travelRatio: 0,
    },
    {
      type: "barrier",
      xRatio: 0.72,
      yRatio: 0.34,
      widthRatio: 0.028,
      heightRatio: 0.18,
      axis: "y",
      travelRatio: 0.14,
      speed: 0.85,
      phase: 0.4,
    },
    {
      type: "barrier",
      xRatio: 0.44,
      yRatio: 0.72,
      widthRatio: 0.17,
      heightRatio: 0.026,
      axis: "x",
      travelRatio: 0.12,
      speed: 0.72,
      phase: 1.2,
    },
  );

  obstaclesInitialized = true;
}

function configureLevelObstacles() {
  obstacles.length = 0;
  const obstacleConfigs = levelConfigs[currentLevel].obstacles;

  if (obstacleConfigs) {
    obstacles.push(...obstacleConfigs.map((obstacle) => ({ ...obstacle })));
  } else {
    createObstacles();
  }

  obstaclesInitialized = true;
  updateObstacles(0);
}

function resizeObstacles() {
  if (!obstaclesInitialized) {
    createObstacles();
  }
  updateObstacles(0);
}

function resizeFinishPoint() {
  const finishRatio = levelConfigs[currentLevel].finishRatio;
  finishPoint.x = width * finishRatio.x;
  finishPoint.y = height * finishRatio.y;
}

function updateObstacles(deltaTime = 0) {
  for (const obstacle of obstacles) {
    const movement =
      Math.sin(elapsedTime * obstacle.speed + obstacle.phase) *
      obstacle.travelRatio;
    const movingOnX = obstacle.axis === "x";
    const movingOnY = obstacle.axis === "y";

    const previousX = obstacle.x ?? width * obstacle.xRatio;
    const previousY = obstacle.y ?? height * obstacle.yRatio;
    obstacle.x =
      width * (obstacle.xRatio + (movingOnX ? movement : 0));
    obstacle.y =
      height * (obstacle.yRatio + (movingOnY ? movement : 0));
    obstacle.width = width * obstacle.widthRatio;
    obstacle.height = height * obstacle.heightRatio;
    obstacle.velocityX =
      deltaTime > 0 ? (obstacle.x - previousX) / deltaTime : 0;
    obstacle.velocityY =
      deltaTime > 0 ? (obstacle.y - previousY) / deltaTime : 0;
    obstacle.angle =
      obstacle.type === "rotating"
        ? elapsedTime * obstacle.rotationSpeed + obstacle.phase
        : 0;
    obstacle.angularVelocity =
      obstacle.type === "rotating" ? obstacle.rotationSpeed : 0;
  }
}

function drawSky() {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  if (currentLevel === 5) {
    gradient.addColorStop(0, "#050812");
    gradient.addColorStop(0.42, "#17152f");
    gradient.addColorStop(0.72, "#4a203d");
    gradient.addColorStop(1, "#100914");
  } else if (currentLevel === 4) {
    gradient.addColorStop(0, "#07191b");
    gradient.addColorStop(0.48, "#12393a");
    gradient.addColorStop(0.74, "#24504a");
    gradient.addColorStop(1, "#081719");
  } else if (currentLevel === 3) {
    gradient.addColorStop(0, "#050014");
    gradient.addColorStop(0.48, "#160431");
    gradient.addColorStop(0.72, "#3a0d4d");
    gradient.addColorStop(1, "#090212");
  } else if (currentLevel === 2) {
    gradient.addColorStop(0, "#13041a");
    gradient.addColorStop(0.48, "#33102f");
    gradient.addColorStop(0.72, "#602235");
    gradient.addColorStop(1, "#150912");
  } else {
    gradient.addColorStop(0, "#03050d");
    gradient.addColorStop(0.48, "#0c1631");
    gradient.addColorStop(0.72, "#182346");
    gradient.addColorStop(1, "#080c18");
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(
    width * 0.68,
    height * 0.45,
    0,
    width * 0.68,
    height * 0.45,
    width * 0.5,
  );
  glow.addColorStop(
    0,
    currentLevel === 5
      ? "rgba(255, 148, 105, 0.26)"
      : currentLevel === 4
      ? "rgba(255, 190, 92, 0.23)"
      : currentLevel === 3
      ? "rgba(190, 90, 255, 0.24)"
      : currentLevel === 2
      ? "rgba(255, 111, 71, 0.22)"
      : "rgba(67, 124, 174, 0.18)",
  );
  glow.addColorStop(
    0.48,
    currentLevel === 5
      ? "rgba(157, 111, 255, 0.14)"
      : currentLevel === 4
      ? "rgba(65, 211, 190, 0.12)"
      : currentLevel === 3
      ? "rgba(124, 62, 190, 0.11)"
      : currentLevel === 2
      ? "rgba(178, 55, 78, 0.1)"
      : "rgba(38, 72, 122, 0.08)",
  );
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawFoundryBackdrop() {
  if (currentLevel !== 4) {
    return;
  }

  const centerX = width * 0.72;
  const centerY = height * 0.35;
  const radius = Math.min(width, height) * 0.2;
  const rotation = elapsedTime * 0.08;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(rotation);
  context.strokeStyle = "rgba(255, 190, 92, 0.18)";
  context.lineWidth = 2;
  context.shadowColor = "#ffbe5c";
  context.shadowBlur = 22;
  for (const ringScale of [0.72, 0.88, 1]) {
    context.beginPath();
    context.arc(0, 0, radius * ringScale, 0, Math.PI * 2);
    context.stroke();
  }
  context.lineWidth = 1;
  context.strokeStyle = "rgba(115, 245, 220, 0.17)";
  for (let spoke = 0; spoke < 12; spoke += 1) {
    const angle = (spoke / 12) * Math.PI * 2;
    context.beginPath();
    context.moveTo(
      Math.cos(angle) * radius * 0.72,
      Math.sin(angle) * radius * 0.72,
    );
    context.lineTo(
      Math.cos(angle) * radius * 1.08,
      Math.sin(angle) * radius * 1.08,
    );
    context.stroke();
  }
  context.restore();

  const reactorGlow = context.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    radius * 1.8,
  );
  reactorGlow.addColorStop(0, "rgba(115, 245, 220, 0.13)");
  reactorGlow.addColorStop(1, "rgba(115, 245, 220, 0)");
  context.fillStyle = reactorGlow;
  context.fillRect(0, 0, width, height);
}

function drawEclipseBackdrop() {
  if (currentLevel !== 5) {
    return;
  }

  const centerX = width * 0.53;
  const centerY = height * 0.3;
  const radius = Math.min(width, height) * 0.22;
  const halo = context.createRadialGradient(
    centerX,
    centerY,
    radius * 0.68,
    centerX,
    centerY,
    radius * 1.65,
  );
  halo.addColorStop(0, "rgba(255, 191, 113, 0.34)");
  halo.addColorStop(0.34, "rgba(255, 123, 123, 0.18)");
  halo.addColorStop(1, "rgba(157, 111, 255, 0)");
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);

  context.save();
  context.translate(centerX, centerY);
  context.rotate(elapsedTime * 0.045);
  context.strokeStyle = "rgba(255, 205, 143, 0.34)";
  context.lineWidth = 2;
  context.shadowColor = "#ffb66d";
  context.shadowBlur = 20;
  for (const ringScale of [0.82, 1, 1.18]) {
    context.beginPath();
    context.ellipse(
      0,
      0,
      radius * ringScale,
      radius * ringScale * 0.42,
      0,
      0,
      Math.PI * 2,
    );
    context.stroke();
  }

  const eclipse = context.createRadialGradient(
    -radius * 0.18,
    -radius * 0.2,
    radius * 0.08,
    0,
    0,
    radius * 0.78,
  );
  eclipse.addColorStop(0, "#090b18");
  eclipse.addColorStop(0.72, "#100b20");
  eclipse.addColorStop(1, "#3a1733");
  context.fillStyle = eclipse;
  context.shadowColor = "#ff8c8c";
  context.shadowBlur = 28;
  context.beginPath();
  context.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const lowerGlow = context.createLinearGradient(0, height * 0.42, 0, height);
  lowerGlow.addColorStop(0, "rgba(157, 111, 255, 0)");
  lowerGlow.addColorStop(1, "rgba(157, 111, 255, 0.12)");
  context.fillStyle = lowerGlow;
  context.fillRect(0, height * 0.42, width, height * 0.58);
}

function drawStars(deltaTime) {
  for (const star of stars) {
    star.x -= star.speed * deltaTime * (gameStarted ? 2.4 : 0.45);
    if (star.x < -4) {
      star.x = width + 4;
    }

    const pulse = 0.72 + Math.sin(elapsedTime * 1.8 + star.x) * 0.28;
    context.globalAlpha = star.alpha * pulse;
    context.fillStyle = "#d9f9ff";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawClouds() {
  const cloudOffset = (elapsedTime * (gameStarted ? 16 : 5)) % (width + 260);

  context.save();
  context.globalAlpha = 0.055;
  context.fillStyle =
    currentLevel === 5
      ? "#d9b7ff"
      : currentLevel === 4
      ? "#a4e6cc"
      : currentLevel === 3
      ? "#d28cff"
      : currentLevel === 2
        ? "#ff8b78"
        : "#89d8ff";

  for (let index = -1; index < 4; index += 1) {
    const x = index * (width / 3 + 180) - cloudOffset;
    const y = height * (0.28 + (index % 2) * 0.12);
    context.beginPath();
    context.ellipse(x, y, 140, 24, 0, 0, Math.PI * 2);
    context.ellipse(x + 95, y - 8, 112, 19, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

function drawSkyline() {
  const baseY = height * 0.84;
  const drift = (elapsedTime * (gameStarted ? 12 : 2)) % 180;

  context.fillStyle =
    currentLevel === 5
      ? "#0b0917"
      : currentLevel === 4
      ? "#071718"
      : currentLevel === 3
      ? "#11061e"
      : currentLevel === 2
        ? "#1b0918"
        : "#080d1a";
  context.beginPath();
  context.moveTo(0, height);

  for (const building of skyline) {
    const x = building.x - drift;
    const top = baseY - building.height;
    context.lineTo(x, baseY);
    context.lineTo(x, top);
    context.lineTo(x + building.width, top);
    context.lineTo(x + building.width, baseY);

    if (building.antenna) {
      context.lineTo(x + building.width * 0.5, top - 22);
      context.lineTo(x + building.width * 0.5, top);
    }
  }

  context.lineTo(width, height);
  context.closePath();
  context.fill();

  context.save();
  context.fillStyle =
    currentLevel === 5
      ? "rgba(255, 190, 125, 0.52)"
      : currentLevel === 4
      ? "rgba(115, 245, 220, 0.46)"
      : currentLevel === 3
      ? "rgba(190, 90, 255, 0.42)"
      : currentLevel === 2
      ? "rgba(255, 191, 71, 0.38)"
      : "rgba(92, 242, 242, 0.34)";
  for (const building of skyline) {
    const x = building.x - drift;
    const top = baseY - building.height;
    for (let row = 0; row < building.litWindows; row += 1) {
      const windowX = x + 10 + (row % 3) * 18;
      const windowY = top + 16 + Math.floor(row / 3) * 24;
      context.fillRect(windowX, windowY, 5, 8);
    }
  }
  context.restore();

  const horizon = context.createLinearGradient(0, baseY - 80, 0, height);
  horizon.addColorStop(0, "rgba(92, 242, 242, 0)");
  horizon.addColorStop(
    0.55,
    currentLevel === 5
      ? "rgba(255, 142, 135, 0.16)"
      : currentLevel === 4
      ? "rgba(115, 245, 220, 0.14)"
      : currentLevel === 3
      ? "rgba(190, 90, 255, 0.14)"
      : currentLevel === 2
      ? "rgba(255, 111, 71, 0.12)"
      : "rgba(92, 242, 242, 0.09)",
  );
  horizon.addColorStop(
    1,
    currentLevel === 5
      ? "rgba(255, 190, 125, 0.24)"
      : currentLevel === 4
      ? "rgba(255, 190, 92, 0.21)"
      : currentLevel === 3
      ? "rgba(190, 90, 255, 0.24)"
      : currentLevel === 2
      ? "rgba(255, 111, 71, 0.22)"
      : "rgba(92, 242, 242, 0.18)",
  );
  context.fillStyle = horizon;
  context.fillRect(0, baseY - 80, width, height - baseY + 80);
}

function drawGrid() {
  const horizon = height * 0.84;
  const gridOffset = (elapsedTime * (gameStarted ? 44 : 7)) % 45;

  context.save();
  context.strokeStyle =
    currentLevel === 5
      ? "rgba(255, 190, 125, 0.19)"
      : currentLevel === 4
      ? "rgba(115, 245, 220, 0.16)"
      : currentLevel === 3
      ? "rgba(190, 90, 255, 0.16)"
      : currentLevel === 2
      ? "rgba(255, 111, 71, 0.14)"
      : "rgba(92, 242, 242, 0.11)";
  context.lineWidth = 1;

  for (let y = horizon + gridOffset; y < height; y += 45) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  for (let x = -width; x < width * 2; x += 90) {
    context.beginPath();
    context.moveTo(width / 2, horizon);
    context.lineTo(x, height);
    context.stroke();
  }

  context.restore();
}

function drawRingChallengePath() {
  if (
    (currentLevel !== 2 &&
      currentLevel !== 3 &&
      currentLevel !== 4 &&
      currentLevel !== 5) ||
    rings.length < 2
  ) {
    return;
  }

  const orderedRings = [...rings].sort(
    (first, second) =>
      (first.challengeIndex ?? 0) - (second.challengeIndex ?? 0),
  );

  context.save();
  context.strokeStyle =
    currentLevel === 5
      ? "rgba(255, 190, 125, 0.38)"
      : currentLevel === 4
        ? "rgba(115, 245, 220, 0.27)"
        : "rgba(255, 191, 71, 0.22)";
  context.lineWidth = 1.5;
  context.setLineDash([5, 9]);
  context.lineDashOffset = elapsedTime * 10;
  context.shadowColor =
    currentLevel === 5
      ? "#ffbe7d"
      : currentLevel === 4
        ? "#73f5dc"
        : "#ffbf47";
  context.shadowBlur = 7;
  context.beginPath();

  for (let index = 0; index < orderedRings.length; index += 1) {
    const ring = orderedRings[index];
    if (index === 0) {
      context.moveTo(ring.x, ring.y);
    } else {
      context.lineTo(ring.x, ring.y);
    }
  }

  if (currentLevel === 4 || currentLevel === 5) {
    context.save();
    context.strokeStyle =
      currentLevel === 5
        ? "rgba(255, 190, 125, 0.045)"
        : "rgba(115, 245, 220, 0.045)";
    context.lineWidth = (currentLevel === 5 ? 22 : 34) * drone.scale;
    context.setLineDash([]);
    context.shadowBlur = 0;
    context.stroke();
    context.restore();
  }

  context.stroke();
  context.setLineDash([]);
  context.restore();
}

function drawFinishPoint() {
  const pulse = 1 + Math.sin(elapsedTime * 3.2) * 0.08;
  const radius = finishPoint.radius * drone.scale * pulse;
  const isUnlocked = finishUnlocked;
  const finishColor = currentLevel === 5 ? "#ffbf71" : "#5cf2f2";
  const activeFinishColor = isUnlocked ? finishColor : "#788899";

  context.save();
  context.translate(finishPoint.x, finishPoint.y);

  context.globalAlpha = isUnlocked ? 0.34 : 0.12;
  context.fillStyle = activeFinishColor;
  context.shadowColor = activeFinishColor;
  context.shadowBlur = isUnlocked ? 30 : 12;
  context.beginPath();
  context.arc(0, 0, radius + 11, 0, Math.PI * 2);
  context.fill();

  context.globalAlpha = 1;
  context.strokeStyle = isUnlocked
    ? finishColor
    : "rgba(120, 136, 153, 0.65)";
  context.lineWidth = 4 * drone.scale;
  context.shadowColor = activeFinishColor;
  context.shadowBlur = isUnlocked ? 18 : 8;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.stroke();

  context.rotate(elapsedTime * 0.45);
  context.setLineDash([8 * drone.scale, 8 * drone.scale]);
  context.lineDashOffset = elapsedTime * 14;
  context.strokeStyle = isUnlocked
    ? "rgba(255, 255, 255, 0.82)"
    : "rgba(120, 136, 153, 0.48)";
  context.lineWidth = 2 * drone.scale;
  context.beginPath();
  context.arc(0, 0, radius - 10 * drone.scale, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  context.rotate(-elapsedTime * 0.45);
  context.fillStyle = isUnlocked ? "#ffbf47" : "#788899";
  context.shadowColor = isUnlocked ? "#ffbf47" : "#788899";
  context.shadowBlur = isUnlocked ? 12 : 5;
  context.beginPath();
  context.moveTo(0, -12 * drone.scale);
  context.lineTo(11 * drone.scale, 7 * drone.scale);
  context.lineTo(-11 * drone.scale, 7 * drone.scale);
  context.closePath();
  context.fill();

  context.restore();
}

function drawRechargeItems() {
  for (const item of rechargeItems) {
    if (!item.active) {
      continue;
    }

    const pulse = 1 + Math.sin(elapsedTime * 3.5 + item.phase) * 0.08;
    const radius = 18 * drone.scale * pulse;

    context.save();
    context.translate(item.x, item.y);
    context.rotate(elapsedTime * 0.28 + item.phase);

    context.globalAlpha = 0.22;
    context.fillStyle = "#5cf2f2";
    context.shadowColor = "#5cf2f2";
    context.shadowBlur = 24;
    context.beginPath();
    context.arc(0, 0, radius + 8, 0, Math.PI * 2);
    context.fill();

    context.globalAlpha = 1;
    context.rotate(-(elapsedTime * 0.28 + item.phase));
    context.fillStyle = "#091929";
    context.strokeStyle = "#5cf2f2";
    context.lineWidth = 2.2;
    context.shadowColor = "#5cf2f2";
    context.shadowBlur = 14;
    context.beginPath();
    context.roundRect(
      -radius * 0.72,
      -radius * 0.48,
      radius * 1.44,
      radius * 0.96,
      radius * 0.16,
    );
    context.fill();
    context.stroke();

    context.fillStyle = "#5cf2f2";
    context.shadowBlur = 9;
    context.fillRect(
      radius * 0.72,
      -radius * 0.18,
      radius * 0.16,
      radius * 0.36,
    );

    context.fillStyle = "#ffbf47";
    context.shadowColor = "#ffbf47";
    context.shadowBlur = 10;
    context.beginPath();
    context.moveTo(radius * 0.08, -radius * 0.34);
    context.lineTo(-radius * 0.24, radius * 0.03);
    context.lineTo(-radius * 0.02, radius * 0.03);
    context.lineTo(-radius * 0.12, radius * 0.34);
    context.lineTo(radius * 0.28, -radius * 0.07);
    context.lineTo(radius * 0.07, -radius * 0.07);
    context.closePath();
    context.fill();

    context.restore();
  }
}

function drawPowerups() {
  for (const powerup of powerups) {
    if (!powerup.active) {
      continue;
    }

    const pulse = 1 + Math.sin(elapsedTime * 4.1 + powerup.phase) * 0.1;
    const radius = 21 * drone.scale * pulse;
    const color =
      powerup.type === "speed"
        ? "#ffbf47"
        : powerup.type === "shield"
          ? "#be5aff"
          : "#5cf2f2";

    context.save();
    context.translate(powerup.x, powerup.y);
    context.rotate(elapsedTime * 0.32 + powerup.phase);

    context.globalAlpha = 0.22;
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = 24;
    context.beginPath();
    context.arc(0, 0, radius + 8, 0, Math.PI * 2);
    context.fill();

    context.globalAlpha = 1;
    context.rotate(-(elapsedTime * 0.32 + powerup.phase));
    context.strokeStyle = color;
    context.fillStyle = "#091929";
    context.lineWidth = 2.4;
    context.shadowColor = color;
    context.shadowBlur = 14;
    context.beginPath();
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * Math.PI * 2;
      const pointX = Math.cos(angle) * radius * 0.72;
      const pointY = Math.sin(angle) * radius * 0.72;
      if (index === 0) {
        context.moveTo(pointX, pointY);
      } else {
        context.lineTo(pointX, pointY);
      }
    }
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = color;
    context.shadowBlur = 10;
    if (powerup.type === "speed") {
      context.beginPath();
      context.moveTo(-radius * 0.32, -radius * 0.42);
      context.lineTo(radius * 0.3, 0);
      context.lineTo(-radius * 0.08, 0);
      context.lineTo(radius * 0.28, radius * 0.42);
      context.lineTo(-radius * 0.32, radius * 0.08);
      context.closePath();
      context.fill();
    } else if (powerup.type === "shield") {
      context.beginPath();
      context.moveTo(0, -radius * 0.45);
      context.lineTo(radius * 0.42, -radius * 0.12);
      context.lineTo(radius * 0.27, radius * 0.38);
      context.lineTo(0, radius * 0.52);
      context.lineTo(-radius * 0.27, radius * 0.38);
      context.lineTo(-radius * 0.42, -radius * 0.12);
      context.closePath();
      context.fill();
    } else {
      context.fillRect(
        -radius * 0.36,
        -radius * 0.15,
        radius * 0.72,
        radius * 0.3,
      );
      context.fillRect(
        -radius * 0.15,
        -radius * 0.36,
        radius * 0.3,
        radius * 0.72,
      );
    }

    context.restore();
  }
}

function roundedRectPath(x, y, rectWidth, rectHeight, radius) {
  const safeRadius = Math.min(radius, rectWidth / 2, rectHeight / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + rectWidth - safeRadius, y);
  context.quadraticCurveTo(x + rectWidth, y, x + rectWidth, y + safeRadius);
  context.lineTo(x + rectWidth, y + rectHeight - safeRadius);
  context.quadraticCurveTo(
    x + rectWidth,
    y + rectHeight,
    x + rectWidth - safeRadius,
    y + rectHeight,
  );
  context.lineTo(x + safeRadius, y + rectHeight);
  context.quadraticCurveTo(x, y + rectHeight, x, y + rectHeight - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
}

function drawObstacles() {
  for (const obstacle of obstacles) {
    const isBarrier = obstacle.type === "barrier";
    const isPlatform = obstacle.type === "platform";
    const isRotating = obstacle.type === "rotating";
    const pulse = 0.78 + Math.sin(elapsedTime * 4 + obstacle.phase) * 0.22;

    context.save();
    context.translate(obstacle.x, obstacle.y);
    if (isRotating) {
      context.translate(obstacle.width * 0.5, obstacle.height * 0.5);
      context.rotate(obstacle.angle);
      context.translate(-obstacle.width * 0.5, -obstacle.height * 0.5);
    }

    if (isBarrier || isPlatform || isRotating) {
      const velocityX = obstacle.velocityX || 0;
      const velocityY = obstacle.velocityY || 0;
      const trailScale = 0.08;
      context.globalAlpha = 0.24;
      context.strokeStyle = isPlatform ? "#be5aff" : "#ffbf47";
      context.lineWidth = 3;
      context.shadowColor = "#ff6f47";
      context.shadowBlur = 12;
      context.beginPath();
      context.moveTo(
        obstacle.width * 0.5 - velocityX * trailScale,
        obstacle.height * 0.5 - velocityY * trailScale,
      );
      context.lineTo(
        obstacle.width * 0.5 + velocityX * trailScale,
        obstacle.height * 0.5 + velocityY * trailScale,
      );
      context.stroke();
      context.globalAlpha = 1;
    }

    context.globalAlpha = 0.24;
    context.fillStyle = isPlatform
      ? "#be5aff"
      : isBarrier || isRotating
        ? "#ff6f47"
        : "#5cf2f2";
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 22;
    roundedRectPath(
      -4,
      -4,
      obstacle.width + 8,
      obstacle.height + 8,
      7,
    );
    context.fill();

    context.globalAlpha = 1;
    const gradient = context.createLinearGradient(
      0,
      0,
      obstacle.width,
      obstacle.height,
    );
    if (isBarrier || isRotating) {
      gradient.addColorStop(0, "#5b1f18");
      gradient.addColorStop(0.45, "#dc5135");
      gradient.addColorStop(1, "#3d1714");
    } else if (isPlatform) {
      gradient.addColorStop(0, "#30104b");
      gradient.addColorStop(0.48, "#7a31a8");
      gradient.addColorStop(1, "#1c092d");
    } else {
      gradient.addColorStop(0, "#18334a");
      gradient.addColorStop(0.48, "#335b70");
      gradient.addColorStop(1, "#101c2c");
    }

    context.fillStyle = gradient;
    context.strokeStyle =
      isPlatform
        ? "rgba(190, 90, 255, 0.92)"
        : isBarrier || isRotating
          ? "rgba(255, 191, 71, 0.92)"
          : "rgba(92, 242, 242, 0.72)";
    context.lineWidth = 2;
    context.shadowColor =
      isPlatform
        ? "#be5aff"
        : isBarrier || isRotating
          ? "#ff6f47"
          : "#5cf2f2";
    context.shadowBlur = 12 * pulse;
    roundedRectPath(0, 0, obstacle.width, obstacle.height, 7);
    context.fill();
    context.stroke();

    context.save();
    roundedRectPath(0, 0, obstacle.width, obstacle.height, 7);
    context.clip();

    context.strokeStyle =
      isPlatform
        ? "rgba(190, 90, 255, 0.58)"
        : isBarrier || isRotating
          ? "rgba(255, 191, 71, 0.55)"
          : "rgba(92, 242, 242, 0.28)";
    context.lineWidth = 3;
    const stripeSpacing = 15;
    const stripeLength = obstacle.width + obstacle.height;

    for (
      let stripe = -stripeLength;
      stripe < stripeLength;
      stripe += stripeSpacing
    ) {
      context.beginPath();
      context.moveTo(stripe, obstacle.height);
      context.lineTo(stripe + obstacle.height, 0);
      context.stroke();
    }
    context.restore();

    context.fillStyle =
      isPlatform
        ? "#be5aff"
        : isBarrier || isRotating
          ? "#ffbf47"
          : "#5cf2f2";
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 10;
    context.globalAlpha = 0.82;

    if (isBarrier || isRotating || isPlatform) {
      const markerCount = Math.max(2, Math.floor(obstacle.width / 22));
      for (let marker = 0; marker < markerCount; marker += 1) {
        const markerX =
          ((marker + 0.5) / markerCount) * obstacle.width;
        context.beginPath();
        context.arc(markerX, obstacle.height / 2, 2.2, 0, Math.PI * 2);
        context.fill();
      }
    } else {
      context.fillRect(
        obstacle.width * 0.18,
        obstacle.height * 0.5 - 1,
        obstacle.width * 0.64,
        2,
      );
    }

    context.restore();
  }
}

function drawRings() {
  for (const ring of rings) {
    if (!ring.active) {
      continue;
    }

    const pulse = 1 + Math.sin(elapsedTime * 3.2 + ring.phase) * 0.055;
    const radius = ring.radius * drone.scale * pulse;
    const rotation = elapsedTime * 0.34 + ring.phase;
    const ringColor = currentLevel === 5 ? "#ffbf71" : "#5cf2f2";

    context.save();
    context.translate(ring.x, ring.y);
    context.rotate(rotation);
    context.scale(1, 0.72);

    context.strokeStyle =
      currentLevel === 5
        ? "rgba(255, 191, 113, 0.16)"
        : "rgba(92, 242, 242, 0.14)";
    context.lineWidth = 20 * drone.scale;
    context.shadowColor = ringColor;
    context.shadowBlur = 28;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();

    context.strokeStyle = ringColor;
    context.lineWidth = 4 * drone.scale;
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();

    context.strokeStyle = "rgba(255, 255, 255, 0.72)";
    context.lineWidth = 1.5 * drone.scale;
    context.shadowBlur = 8;
    context.beginPath();
    context.arc(0, 0, radius - 7 * drone.scale, 0, Math.PI * 2);
    context.stroke();

    context.restore();

    context.save();
    context.translate(ring.x, ring.y);
    context.fillStyle =
      currentLevel === 5
        ? "rgba(255, 191, 113, 0.08)"
        : "rgba(92, 242, 242, 0.08)";
    context.shadowColor = ringColor;
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(0, 0, 7 * drone.scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function createCollectionBurst(ring) {
  for (let index = 0; index < 22; index += 1) {
    const angle = (index / 22) * Math.PI * 2 + randomBetween(-0.12, 0.12);
    const speed = randomBetween(55, 145);
    collectionBursts.push({
      x: ring.x,
      y: ring.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      age: 0,
      lifetime: randomBetween(0.45, 0.78),
      size: randomBetween(1.8, 4.2),
    });
  }

  collectionBursts.push({
    x: ring.x,
    y: ring.y,
    age: 0,
    lifetime: 0.55,
    size: 0,
    shockwave: true,
  });
}

function updateRings(deltaTime) {
  if (!gameStarted || levelCompleted) {
    return;
  }

  for (const ring of rings) {
    if (!ring.active) {
      ring.respawnTimer -= deltaTime;
      if (ring.respawnTimer <= 0) {
        ring.x = randomBetween(width * 0.12, width * 0.88);
        ring.y = randomBetween(height * 0.16, height * 0.72);
        ring.phase = randomBetween(0, Math.PI * 2);
        ring.active = true;
      }
      continue;
    }

    const distanceX = drone.x - ring.x;
    const distanceY = drone.y - ring.y;
    const distance = Math.hypot(distanceX, distanceY);
    const collectionRadius =
      ring.radius *
      drone.scale *
      (currentLevel === 5 ? 0.3 : currentLevel === 4 ? 0.38 : 0.55);

    if (distance <= collectionRadius) {
      ring.active = false;
      ring.respawnTimer = 1.35;
      score += 100;
      collectedRings += 1;
      scoreValue.textContent = String(score).padStart(4, "0");
      ringsValue.textContent = String(collectedRings);
      scoreValue.classList.remove("is-bumped");
      void scoreValue.offsetWidth;
      scoreValue.classList.add("is-bumped");
      createCollectionBurst(ring);
      if (
        currentLevel === 2 &&
        collectedRings >= levelRingTarget &&
        !allRingsBonusAwarded
      ) {
        allRingsBonusAwarded = true;
        score += 500;
        scoreValue.textContent = String(score).padStart(4, "0");
        bonusValue.textContent = "Bonus +500 earned";
        bonusValue.classList.add("is-earned");
      }
      updateLevelObjective();
    }
  }
}

function updateLevelObjective() {
  finishUnlocked = collectedRings >= levelRingTarget;
  objectiveLevelLabel.textContent = `Level ${currentLevel} Objective`;
  bonusValue.classList.toggle(
    "is-visible",
    currentLevel === 2 && !allRingsBonusAwarded,
  );
  bonusValue.classList.toggle("is-earned", allRingsBonusAwarded);
  bonusValue.textContent = allRingsBonusAwarded
    ? "Bonus +500 earned"
    : "Bonus +500";
  objectiveValue.textContent = finishUnlocked
    ? "Finish unlocked — reach the finish"
    : currentLevel === 4
      ? `Thread the narrow route: collect ${levelRingTarget - collectedRings} more rings, then reach finish`
      : currentLevel === 5
        ? `Expert route: collect ${levelRingTarget - collectedRings} more rings, conserve battery, then reach finish`
        : `Collect ${levelRingTarget - collectedRings} more ring${levelRingTarget - collectedRings === 1 ? "" : "s"}, then reach finish`;
}

function resetRechargeItems() {
  for (const item of rechargeItems) {
    item.active = true;
    item.respawnTimer = 0;
  }
}

function startLevel(level, preserveScore = false) {
  if (!levelConfigs[level]) {
    return;
  }

  currentLevel = level;
  levelRingTarget = levelConfigs[level].ringTarget;
  levelCompleted = false;
  finishUnlocked = false;
  allRingsBonusAwarded = false;
  collectedRings = 0;
  rechargeCount = 0;
  collisionCount = 0;
  collisionCooldown = 0;
  impactFlash = 0;
  missionElapsedTime = 0;
  const startingBattery =
    levelConfigs[level].startingBattery === undefined
      ? 100
      : levelConfigs[level].startingBattery;
  batteryPercent = startingBattery;
  activeKeys.clear();

  if (!preserveScore) {
    score = 0;
  }

  configureLevelRings();
  configureLevelObstacles();
  configureLevelPowerups();
  resetRechargeItems();
  resizeFinishPoint();
  drone.x = width * 0.5;
  drone.y = height * 0.52;
  drone.velocityX = 0;
  drone.velocityY = 0;
  clampDronePosition();

  scoreValue.textContent = String(score).padStart(4, "0");
  ringsValue.textContent = "0";
  timerValue.textContent = "00:00";
  const displayedBattery = Math.ceil(batteryPercent);
  const isLowBattery = batteryPercent <= 25;
  batteryValue.textContent = `${displayedBattery}%`;
  batteryFill.style.width = `${batteryPercent}%`;
  batteryMeter.setAttribute("aria-valuenow", String(displayedBattery));
  batteryStat.classList.toggle("is-low", isLowBattery);
  batteryWarning.classList.toggle("is-visible", isLowBattery);
  batteryWarning.setAttribute("aria-hidden", String(!isLowBattery));
  speedBoostRemaining = 0;
  shieldRemaining = 0;
  powerupMessageRemaining = 0;
  powerupMessage = "";
  powerupStatusValue.textContent = "None";
  powerupHud.classList.toggle("is-visible", currentLevel === 3);
  completionTitle.textContent = "Mission Complete";
  finalScoreLabel.textContent = "Final Score";
  levelCompleteScreen.classList.remove("is-visible");
  levelCompleteScreen.setAttribute("aria-hidden", "true");
  nextLevelStatus.textContent = "";
  nextLevelButton.disabled = false;
  nextLevelButton.textContent =
    currentLevel === 2
      ? "Enter Level 3"
      : currentLevel === 3
        ? "Enter Level 4"
        : currentLevel === 4
          ? "Unlock Level 5"
          : currentLevel === 5
            ? "Final Level"
            : "Next Level";
  objectiveLevelLabel.textContent = `Level ${currentLevel} Objective`;
  bonusValue.classList.toggle("is-visible", currentLevel === 2);
  bonusValue.classList.toggle("is-earned", false);
  bonusValue.textContent = "Bonus +500";
  objectiveValue.textContent =
    currentLevel === 4
      ? `Thread the narrow route: collect ${levelRingTarget} rings, then reach finish`
      : currentLevel === 5
        ? `Expert route: collect ${levelRingTarget} rings, conserve battery, then reach finish`
        : `Collect ${levelRingTarget} rings, then reach finish`;
}

function completeLevel() {
  if (levelCompleted) {
    return;
  }

  levelCompleted = true;
  activeKeys.clear();
  finalScoreValue.textContent = String(score).padStart(4, "0");
  finalRingsValue.textContent = String(collectedRings);
  finalTimeValue.textContent = formatMissionTime(missionElapsedTime);
  finalBatteryValue.textContent = `${Math.ceil(batteryPercent)}%`;
  completionLevelLabel.textContent = `Level ${currentLevel}`;
  completionTitle.textContent = currentLevel === 5 ? "Victory!" : "Mission Complete";
  finalScoreLabel.textContent =
    currentLevel === 5 ? "Total Score" : "Final Score";
  completionMessage.textContent =
    currentLevel === 2
      ? "The storm route is clear. Finish reached."
      : currentLevel === 3
        ? "The neon route is clear. Finish reached."
        : currentLevel === 4
          ? "The foundry gauntlet is clear. Finish reached."
          : currentLevel === 5
            ? "The eclipse course is conquered. Drone Dash is complete."
            : "Every ring collected. Finish reached.";
  levelCompleteScreen.classList.add("is-visible");
  levelCompleteScreen.setAttribute("aria-hidden", "false");
  objectiveValue.textContent = `Level ${currentLevel} complete`;
  nextLevelStatus.textContent = "";
  nextLevelButton.disabled = false;
  nextLevelButton.textContent =
    currentLevel === 2
      ? "Enter Level 3"
      : currentLevel === 3
        ? "Enter Level 4"
        : currentLevel === 4
          ? level5Unlocked
            ? "Enter Level 5"
            : "Unlock Level 5"
          : currentLevel === 5
              ? "Restart Game"
            : "Next Level";
  if (currentLevel === 4) {
    nextLevelButton.disabled = false;
    nextLevelStatus.textContent = level5Unlocked
      ? "Level 5 unlocked — enter the final mission."
      : "";
  } else if (currentLevel === 5) {
    nextLevelButton.disabled = false;
    nextLevelStatus.textContent = "All five levels complete. Drone Dash conquered.";
  }
}

function updateLevelProgress() {
  if (!gameStarted || levelCompleted || !finishUnlocked) {
    return;
  }

  const distance = Math.hypot(
    drone.x - finishPoint.x,
    drone.y - finishPoint.y,
  );
  if (distance <= finishPoint.radius + 34 * drone.scale) {
    completeLevel();
  }
}

function createBatteryBurst(item) {
    for (let index = 0; index < 16; index += 1) {
      const angle = (index / 16) * Math.PI * 2 + randomBetween(-0.1, 0.1);
      const speed = randomBetween(45, 120);
      collectionBursts.push({
        x: item.x,
        y: item.y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        age: 0,
        lifetime: randomBetween(0.45, 0.72),
        size: randomBetween(2, 4),
        battery: true,
      });
    }

    collectionBursts.push({
      x: item.x,
      y: item.y,
      age: 0,
      lifetime: 0.48,
      size: 0,
      shockwave: true,
      battery: true,
    });
}

function updateRechargeItems(deltaTime) {
    if (!gameStarted || levelCompleted) {
      return;
    }

    for (const item of rechargeItems) {
      if (!item.active) {
        item.respawnTimer -= deltaTime;
        if (item.respawnTimer <= 0) {
          item.xRatio = randomBetween(0.12, 0.88);
          item.yRatio = randomBetween(0.16, 0.78);
          item.x = width * item.xRatio;
          item.y = height * item.yRatio;
          item.phase = randomBetween(0, Math.PI * 2);
          item.active = true;
        }
        continue;
      }

      const distance = Math.hypot(drone.x - item.x, drone.y - item.y);
      const collectionRadius = 31 * drone.scale;

      if (distance <= collectionRadius) {
        item.active = false;
        item.respawnTimer = 8;
        const rechargeAmount =
          levelConfigs[currentLevel].rechargeAmount === undefined
            ? 30
            : levelConfigs[currentLevel].rechargeAmount;
        batteryPercent = Math.min(100, batteryPercent + rechargeAmount);
        rechargeCount += 1;
        createBatteryBurst(item);
        batteryValue.classList.remove("is-bumped");
        void batteryValue.offsetWidth;
        batteryValue.classList.add("is-bumped");
      }
    }
  }

function createPowerupBurst(powerup) {
      const color =
        powerup.type === "speed"
          ? "#ffbf47"
          : powerup.type === "shield"
            ? "#be5aff"
            : "#5cf2f2";

      for (let index = 0; index < 20; index += 1) {
        const angle = (index / 20) * Math.PI * 2 + randomBetween(-0.1, 0.1);
        const speed = randomBetween(55, 145);
        collectionBursts.push({
          x: powerup.x,
          y: powerup.y,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed,
          age: 0,
          lifetime: randomBetween(0.48, 0.78),
          size: randomBetween(2, 4.6),
          powerupColor: color,
        });
      }

      collectionBursts.push({
        x: powerup.x,
        y: powerup.y,
        age: 0,
        lifetime: 0.52,
        size: 0,
        shockwave: true,
        powerupColor: color,
      });
}

function updatePowerups(deltaTime) {
      if (!gameStarted || levelCompleted || currentLevel !== 3) {
        return;
      }

      for (const powerup of powerups) {
        if (!powerup.active) {
          powerup.respawnTimer -= deltaTime;
          if (powerup.respawnTimer <= 0) {
            powerup.active = true;
          }
          continue;
        }

        const distance = Math.hypot(
          drone.x - powerup.x,
          drone.y - powerup.y,
        );
        if (distance > 34 * drone.scale) {
          continue;
        }

        powerup.active = false;
        powerup.respawnTimer = 12;
        createPowerupBurst(powerup);

        if (powerup.type === "speed") {
          speedBoostRemaining = 6;
          powerupMessage = "Speed Boost";
        } else if (powerup.type === "shield") {
          shieldRemaining = 7;
          powerupMessage = "Shield Active";
        } else {
          batteryPercent = Math.min(100, batteryPercent + 40);
          powerupMessage = "Battery +40";
        }

        powerupMessageRemaining = 1.6;
      }
}

function updatePowerupTimers(deltaTime) {
      speedBoostRemaining = Math.max(0, speedBoostRemaining - deltaTime);
      shieldRemaining = Math.max(0, shieldRemaining - deltaTime);
      powerupMessageRemaining = Math.max(
        0,
        powerupMessageRemaining - deltaTime,
      );

      if (speedBoostRemaining > 0) {
        powerupStatusValue.textContent =
          `Speed Boost ${speedBoostRemaining.toFixed(1)}s`;
      } else if (shieldRemaining > 0) {
        powerupStatusValue.textContent =
          `Shield ${shieldRemaining.toFixed(1)}s`;
      } else if (powerupMessageRemaining > 0) {
        powerupStatusValue.textContent = powerupMessage;
      } else {
        powerupStatusValue.textContent = "None";
    }
}

function updateCollectionBursts(deltaTime) {
  for (let index = collectionBursts.length - 1; index >= 0; index -= 1) {
    const particle = collectionBursts[index];
    particle.age += deltaTime;

    if (particle.age >= particle.lifetime) {
      collectionBursts.splice(index, 1);
      continue;
    }

    if (!particle.shockwave) {
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;
      particle.velocityX *= Math.exp(-deltaTime * 2.4);
      particle.velocityY *= Math.exp(-deltaTime * 2.4);
    }
  }
}

function formatMissionTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function updateHud(deltaTime) {
  if (!gameStarted || levelCompleted) {
    return;
  }

  missionElapsedTime += deltaTime;
  const batteryDrainRate =
    levelConfigs[currentLevel].batteryDrainRate === undefined
      ? 0.2
      : levelConfigs[currentLevel].batteryDrainRate;
  batteryPercent = Math.max(0, batteryPercent - deltaTime * batteryDrainRate);
  timerValue.textContent = formatMissionTime(missionElapsedTime);
  const displayedBattery = Math.ceil(batteryPercent);
  batteryValue.textContent = `${displayedBattery}%`;
  batteryFill.style.width = `${batteryPercent}%`;
  batteryMeter.setAttribute("aria-valuenow", String(displayedBattery));

  const isLow = batteryPercent <= 25;
  batteryStat.classList.toggle("is-low", isLow);
  batteryWarning.classList.toggle("is-visible", isLow);
  batteryWarning.setAttribute("aria-hidden", String(!isLow));
}

function drawCollectionBursts() {
  for (const particle of collectionBursts) {
    const progress = particle.age / particle.lifetime;
    context.save();
    context.globalAlpha = 1 - progress;

    if (particle.shockwave) {
      context.strokeStyle =
        particle.powerupColor ||
        (particle.battery ? "#5cf2f2" : "#5cf2f2");
      context.lineWidth = 4 * (1 - progress);
      context.shadowColor =
        particle.powerupColor ||
        (particle.battery ? "#5cf2f2" : "#5cf2f2");
      context.shadowBlur = 20;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        12 + progress * 85 * drone.scale,
        0,
        Math.PI * 2,
      );
      context.stroke();
    } else {
      context.fillStyle =
        progress < 0.35
          ? "#ffffff"
          : particle.powerupColor ||
            (particle.battery ? "#5cf2f2" : "#ffbf47");
      context.shadowColor =
        particle.powerupColor ||
        (particle.battery ? "#5cf2f2" : "#ffbf47");
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        particle.size * (1 - progress * 0.55),
        0,
        Math.PI * 2,
      );
      context.fill();
    }

    context.restore();
  }
}

function getMovementInput() {
  const left = activeKeys.has("ArrowLeft") || activeKeys.has("KeyA");
  const right = activeKeys.has("ArrowRight") || activeKeys.has("KeyD");
  const up = activeKeys.has("ArrowUp") || activeKeys.has("KeyW");
  const down = activeKeys.has("ArrowDown") || activeKeys.has("KeyS");

  let x = Number(right) - Number(left);
  let y = Number(down) - Number(up);

  if (x !== 0 && y !== 0) {
    const diagonalScale = 1 / Math.sqrt(2);
    x *= diagonalScale;
    y *= diagonalScale;
  }

  return { x, y };
}

function clampDronePosition() {
  const marginX = 58 * drone.scale;
  const marginY = 38 * drone.scale;
  drone.x = Math.max(marginX, Math.min(width - marginX, drone.x));
  drone.y = Math.max(marginY, Math.min(height - marginY, drone.y));
}

function updateDrone(deltaTime) {
  if (!gameStarted || levelCompleted) {
    return;
  }

  const input = getMovementInput();
  const maximumSpeed =
    speedBoostRemaining > 0 ? 620 : 430;
  const targetVelocityX = input.x * maximumSpeed;
  const targetVelocityY = input.y * maximumSpeed;
  const hasInput = input.x !== 0 || input.y !== 0;
  const response = 1 - Math.exp(-deltaTime * (hasInput ? 5.8 : 8));

  if (hasInput) {
    drone.velocityX +=
      (targetVelocityX - drone.velocityX) * response;
    drone.velocityY +=
      (targetVelocityY - drone.velocityY) * response;
  } else {
    drone.velocityX *= Math.exp(-deltaTime * 8);
    drone.velocityY *= Math.exp(-deltaTime * 8);
  }

  drone.x += drone.velocityX * deltaTime;
  drone.y += drone.velocityY * deltaTime;
  clampDronePosition();

  if (drone.x <= 58 * drone.scale || drone.x >= width - 58 * drone.scale) {
    drone.velocityX = 0;
  }
  if (drone.y <= 38 * drone.scale || drone.y >= height - 38 * drone.scale) {
    drone.velocityY = 0;
  }

  const targetTilt =
    (drone.velocityX / maximumSpeed) * 0.16 -
    (drone.velocityY / maximumSpeed) * 0.035;
  drone.tilt += (targetTilt - drone.tilt) * response;
  drone.rotorPhase += deltaTime * (26 + Math.abs(drone.velocityX) * 0.035);
}

function createImpactBurst(x, y, normalX, normalY) {
  for (let index = 0; index < 18; index += 1) {
    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(70, 175);
    impactBursts.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed + normalX * 45,
      velocityY: Math.sin(angle) * speed + normalY * 45,
      age: 0,
      lifetime: randomBetween(0.32, 0.62),
      size: randomBetween(2, 4.5),
    });
  }

  impactBursts.push({
    x,
    y,
    age: 0,
    lifetime: 0.42,
    size: 0,
    shockwave: true,
  });
}

function updateImpactEffects(deltaTime) {
  collisionCooldown = Math.max(0, collisionCooldown - deltaTime);
  impactFlash = Math.max(0, impactFlash - deltaTime * 2.8);

  for (let index = impactBursts.length - 1; index >= 0; index -= 1) {
    const particle = impactBursts[index];
    particle.age += deltaTime;

    if (particle.age >= particle.lifetime) {
      impactBursts.splice(index, 1);
      continue;
    }

    if (!particle.shockwave) {
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;
      particle.velocityX *= Math.exp(-deltaTime * 3.4);
      particle.velocityY *= Math.exp(-deltaTime * 3.4);
    }
  }
}

function resolveDroneObstacleCollisions() {
  if (!gameStarted || levelCompleted) {
    return;
  }

  const droneRadius = 34 * drone.scale;

  for (const obstacle of obstacles) {
    let nearestX;
    let nearestY;
    let offsetX;
    let offsetY;
    let distance;
    let normalX;
    let normalY;

    if (obstacle.type === "rotating") {
      const centerX = obstacle.x + obstacle.width * 0.5;
      const centerY = obstacle.y + obstacle.height * 0.5;
      const cosine = Math.cos(obstacle.angle);
      const sine = Math.sin(obstacle.angle);
      const localDroneX =
        (drone.x - centerX) * cosine +
        (drone.y - centerY) * sine;
      const localDroneY =
        -(drone.x - centerX) * sine +
        (drone.y - centerY) * cosine;
      const localNearestX = Math.max(
        -obstacle.width * 0.5,
        Math.min(localDroneX, obstacle.width * 0.5),
      );
      const localNearestY = Math.max(
        -obstacle.height * 0.5,
        Math.min(localDroneY, obstacle.height * 0.5),
      );
      const localOffsetX = localDroneX - localNearestX;
      const localOffsetY = localDroneY - localNearestY;
      distance = Math.hypot(localOffsetX, localOffsetY);
      nearestX =
        centerX +
        localNearestX * cosine -
        localNearestY * sine;
      nearestY =
        centerY +
        localNearestX * sine +
        localNearestY * cosine;
      offsetX =
        (localOffsetX * cosine - localOffsetY * sine);
      offsetY =
        (localOffsetX * sine + localOffsetY * cosine);
      normalX = distance > 0.001 ? offsetX / distance : 0;
      normalY = distance > 0.001 ? offsetY / distance : 0;

      if (distance <= 0.001) {
        const sideDistances = [
          {
            distance: localDroneX + obstacle.width * 0.5,
            normalX: -1,
            normalY: 0,
          },
          {
            distance: obstacle.width * 0.5 - localDroneX,
            normalX: 1,
            normalY: 0,
          },
          {
            distance: localDroneY + obstacle.height * 0.5,
            normalX: 0,
            normalY: -1,
          },
          {
            distance: obstacle.height * 0.5 - localDroneY,
            normalX: 0,
            normalY: 1,
          },
        ];
        const nearestSide = sideDistances.reduce((nearest, side) =>
          side.distance < nearest.distance ? side : nearest,
        );
        normalX =
          nearestSide.normalX * cosine -
          nearestSide.normalY * sine;
        normalY =
          nearestSide.normalX * sine +
          nearestSide.normalY * cosine;
        distance = -nearestSide.distance;
      }
    } else {
      nearestX = Math.max(
        obstacle.x,
        Math.min(drone.x, obstacle.x + obstacle.width),
      );
      nearestY = Math.max(
        obstacle.y,
        Math.min(drone.y, obstacle.y + obstacle.height),
      );
      offsetX = drone.x - nearestX;
      offsetY = drone.y - nearestY;
      distance = Math.hypot(offsetX, offsetY);
      normalX = distance > 0.001 ? offsetX / distance : 0;
      normalY = distance > 0.001 ? offsetY / distance : 0;
    }

    if (distance >= droneRadius) {
      continue;
    }

    if (distance <= 0.001 && obstacle.type !== "rotating") {
      const distancesToSides = [
        { distance: drone.x - obstacle.x, normalX: -1, normalY: 0 },
        {
          distance: obstacle.x + obstacle.width - drone.x,
          normalX: 1,
          normalY: 0,
        },
        { distance: drone.y - obstacle.y, normalX: 0, normalY: -1 },
        {
          distance: obstacle.y + obstacle.height - drone.y,
          normalX: 0,
          normalY: 1,
        },
      ];
      const nearestSide = distancesToSides.reduce((nearest, side) =>
        side.distance < nearest.distance ? side : nearest,
      );
      normalX = nearestSide.normalX;
      normalY = nearestSide.normalY;
      distance = -nearestSide.distance;
    }

    const penetration = droneRadius - distance;
    drone.x += normalX * penetration;
    drone.y += normalY * penetration;

    let obstacleVelocityX = obstacle.velocityX || 0;
    let obstacleVelocityY = obstacle.velocityY || 0;
    if (obstacle.type === "rotating") {
      const centerX = obstacle.x + obstacle.width * 0.5;
      const centerY = obstacle.y + obstacle.height * 0.5;
      const contactOffsetX = nearestX - centerX;
      const contactOffsetY = nearestY - centerY;
      obstacleVelocityX +=
        -obstacle.angularVelocity * contactOffsetY;
      obstacleVelocityY +=
        obstacle.angularVelocity * contactOffsetX;
    }
    const relativeVelocityAlongNormal =
      (drone.velocityX - obstacleVelocityX) * normalX +
      (drone.velocityY - obstacleVelocityY) * normalY;
    if (relativeVelocityAlongNormal < 0) {
      drone.velocityX -=
        relativeVelocityAlongNormal * normalX * 1.35;
      drone.velocityY -=
        relativeVelocityAlongNormal * normalY * 1.35;
    }

    if (collisionCooldown <= 0) {
      collisionCooldown = 0.18;
      if (shieldRemaining > 0) {
        shieldRemaining = 0;
        powerupMessage = "Shield absorbed impact";
        powerupMessageRemaining = 1.8;
        powerupStatusValue.textContent = powerupMessage;
      } else {
        collisionCount += 1;
        impactFlash = 0.48;
        createImpactBurst(
          drone.x - normalX * droneRadius,
          drone.y - normalY * droneRadius,
          normalX,
          normalY,
        );
      }
    }

    clampDronePosition();
  }
}

function drawImpactEffects() {
  if (impactFlash > 0) {
    context.save();
    context.globalAlpha = impactFlash * 0.16;
    context.fillStyle = "#ff6f47";
    context.fillRect(0, 0, width, height);
    context.restore();
  }

  for (const particle of impactBursts) {
    const progress = particle.age / particle.lifetime;
    context.save();
    context.globalAlpha = 1 - progress;

    if (particle.shockwave) {
      context.strokeStyle = "#ff6f47";
      context.lineWidth = 3 * (1 - progress);
      context.shadowColor = "#ff6f47";
      context.shadowBlur = 16;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        8 + progress * 64 * drone.scale,
        0,
        Math.PI * 2,
      );
      context.stroke();
    } else {
      context.fillStyle = progress < 0.32 ? "#ffffff" : "#ffbf47";
      context.shadowColor = "#ff6f47";
      context.shadowBlur = 10;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        particle.size * (1 - progress * 0.5),
        0,
        Math.PI * 2,
      );
      context.fill();
    }

    context.restore();
  }
}

function drawDrone() {
  const hoverOffset = Math.sin(elapsedTime * 3.2) * 3;
  const rotorGlow = 0.55 + Math.sin(drone.rotorPhase * 0.7) * 0.18;

  context.save();
  context.translate(drone.x, drone.y + hoverOffset);
  context.rotate(drone.tilt);
  context.scale(drone.scale, drone.scale);

  if (shieldRemaining > 0) {
    context.save();
    context.globalAlpha =
      0.42 + Math.sin(elapsedTime * 7) * 0.12;
    context.strokeStyle = "#be5aff";
    context.lineWidth = 3;
    context.shadowColor = "#be5aff";
    context.shadowBlur = 22;
    context.beginPath();
    context.arc(0, 0, 63, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  context.save();
  context.globalAlpha = 0.26;
  context.fillStyle = "#5cf2f2";
  context.shadowColor = "#5cf2f2";
  context.shadowBlur = 25;
  context.beginPath();
  context.ellipse(0, 20, 58, 13, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.strokeStyle = "#25344a";
  context.lineWidth = 7;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-22, -7);
  context.lineTo(-46, -18);
  context.moveTo(22, -7);
  context.lineTo(46, -18);
  context.moveTo(-20, 8);
  context.lineTo(-43, 20);
  context.moveTo(20, 8);
  context.lineTo(43, 20);
  context.stroke();

  context.strokeStyle = "#75dce9";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-22, -7);
  context.lineTo(-46, -18);
  context.moveTo(22, -7);
  context.lineTo(46, -18);
  context.moveTo(-20, 8);
  context.lineTo(-43, 20);
  context.moveTo(20, 8);
  context.lineTo(43, 20);
  context.stroke();

  const rotorPositions = [
    [-48, -20],
    [48, -20],
    [-45, 22],
    [45, 22],
  ];

  context.save();
  context.strokeStyle = "rgba(92, 242, 242, 0.78)";
  context.lineWidth = 2;
  context.shadowColor = "#5cf2f2";
  context.shadowBlur = 13 * rotorGlow;

  for (const [rotorX, rotorY] of rotorPositions) {
    context.save();
    context.translate(rotorX, rotorY);
    context.rotate(drone.rotorPhase);
    context.beginPath();
    context.moveTo(-20, 0);
    context.lineTo(20, 0);
    context.stroke();
    context.restore();

    context.fillStyle = "#5cf2f2";
    context.beginPath();
    context.arc(rotorX, rotorY, 4, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  const bodyGradient = context.createLinearGradient(-35, -20, 35, 24);
  bodyGradient.addColorStop(0, "#d8f4f7");
  bodyGradient.addColorStop(0.38, "#79bac6");
  bodyGradient.addColorStop(1, "#1b3549");
  context.fillStyle = bodyGradient;
  context.shadowColor = "rgba(92, 242, 242, 0.45)";
  context.shadowBlur = 18;
  context.beginPath();
  context.moveTo(-30, -11);
  context.quadraticCurveTo(-22, -24, -5, -23);
  context.lineTo(20, -17);
  context.quadraticCurveTo(34, -10, 31, 8);
  context.quadraticCurveTo(22, 23, 2, 22);
  context.lineTo(-19, 17);
  context.quadraticCurveTo(-35, 10, -30, -11);
  context.closePath();
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = "#091929";
  context.beginPath();
  context.moveTo(-17, -10);
  context.quadraticCurveTo(-7, -20, 11, -14);
  context.quadraticCurveTo(23, -8, 19, 5);
  context.quadraticCurveTo(10, 14, -6, 12);
  context.quadraticCurveTo(-21, 8, -17, -10);
  context.closePath();
  context.fill();

  const cameraGradient = context.createRadialGradient(-5, -3, 1, -5, -3, 12);
  cameraGradient.addColorStop(0, "#c7ffff");
  cameraGradient.addColorStop(0.25, "#5cf2f2");
  cameraGradient.addColorStop(1, "#0d778c");
  context.fillStyle = cameraGradient;
  context.beginPath();
  context.arc(-5, -2, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffbf47";
  context.shadowColor = "#ffbf47";
  context.shadowBlur = 10;
  context.fillRect(-24, 7, 7, 3);
  context.fillRect(17, 7, 7, 3);

  context.restore();
}

function render(timestamp) {
  const deltaTime = previousTimestamp
    ? Math.min((timestamp - previousTimestamp) / 1000, 0.05)
    : 0;
  previousTimestamp = timestamp;
  elapsedTime += deltaTime;

  updateObstacles(deltaTime);

  drawSky();
  drawFoundryBackdrop();
  drawEclipseBackdrop();
  drawStars(deltaTime);
  drawClouds();
  drawSkyline();
  drawGrid();
  drawRingChallengePath();
  drawFinishPoint();
  drawRings();
  drawPowerups();
  drawRechargeItems();
  drawObstacles();
  updateDrone(deltaTime);
  resolveDroneObstacleCollisions();
  updateRings(deltaTime);
  updateRechargeItems(deltaTime);
  updatePowerups(deltaTime);
  updateCollectionBursts(deltaTime);
  updatePowerupTimers(deltaTime);
  updateLevelProgress();
  updateHud(deltaTime);
  updateImpactEffects(deltaTime);
  drawDrone();
  drawCollectionBursts();
  drawImpactEffects();

  window.requestAnimationFrame(render);
}

function startGame() {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  titleScreen.classList.add("is-hidden");
  hud.classList.add("is-visible");
  hud.setAttribute("aria-hidden", "false");
  titleScreen.setAttribute("aria-hidden", "true");
}

function restartGame() {
  gameStarted = false;
  elapsedTime = 0;
  previousTimestamp = 0;
  level3Unlocked = false;
  level4Unlocked = false;
  level5Unlocked = false;
  collectionBursts.length = 0;
  impactBursts.length = 0;
  startLevel(1);
  titleScreen.classList.remove("is-hidden");
  titleScreen.setAttribute("aria-hidden", "false");
  hud.classList.remove("is-visible");
  hud.setAttribute("aria-hidden", "true");
  startButton.focus();
}

startButton.addEventListener("click", startGame);

nextLevelButton.addEventListener("click", () => {
  if (currentLevel === 1) {
    startLevel(2, true);
    return;
  }

  if (currentLevel === 2) {
    level3Unlocked = true;
    startLevel(3, true);
    return;
  }

  if (currentLevel === 3 && levelCompleted) {
    level4Unlocked = true;
    startLevel(4, true);
    return;
  }

  if (currentLevel === 4 && levelCompleted) {
    level5Unlocked = true;
    startLevel(5, true);
    return;
  }

  if (currentLevel === 5 && levelCompleted) {
    restartGame();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !gameStarted) {
    event.preventDefault();
    startGame();
  }

  if (movementKeys.has(event.code)) {
    event.preventDefault();
    activeKeys.add(event.code);
  }
});

window.addEventListener("keyup", (event) => {
  if (movementKeys.has(event.code)) {
    event.preventDefault();
    activeKeys.delete(event.code);
  }
});

window.addEventListener("blur", () => activeKeys.clear());

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
window.requestAnimationFrame(render);

window.droneDash = {
  getState() {
    return {
      x: drone.x,
      y: drone.y,
      velocityX: drone.velocityX,
      velocityY: drone.velocityY,
      scale: drone.scale,
      score,
      collectedRings,
      missionElapsedTime,
      batteryPercent,
      rechargeCount,
      finishUnlocked,
      levelCompleted,
      levelRingTarget,
      currentLevel,
      level3Unlocked,
      level4Unlocked,
      level5Unlocked,
      allRingsBonusAwarded,
      speedBoostRemaining,
      shieldRemaining,
      powerups: powerups.map((powerup) => ({
        type: powerup.type,
        x: powerup.x,
        y: powerup.y,
        active: powerup.active,
      })),
      collisionCount,
      impactFlash,
      rings: rings.map((ring) => ({
        x: ring.x,
        y: ring.y,
        active: ring.active,
      })),
      finishPoint: {
        x: finishPoint.x,
        y: finishPoint.y,
        radius: finishPoint.radius,
      },
      rechargeItems: rechargeItems.map((item) => ({
        x: item.x,
        y: item.y,
        active: item.active,
      })),
      obstacles: obstacles.map((obstacle) => ({
        type: obstacle.type,
        x: obstacle.x,
        y: obstacle.y,
        width: obstacle.width,
        height: obstacle.height,
        velocityX: obstacle.velocityX || 0,
        velocityY: obstacle.velocityY || 0,
        axis: obstacle.axis || null,
        angle: obstacle.angle || 0,
        angularVelocity: obstacle.angularVelocity || 0,
      })),
    };
  },
  setBattery(percent) {
    batteryPercent = Math.max(0, Math.min(100, Number(percent) || 0));
  },
  setDronePosition(x, y) {
    drone.x = Math.max(0, Math.min(width, Number(x) || 0));
    drone.y = Math.max(0, Math.min(height, Number(y) || 0));
    drone.velocityX = 0;
    drone.velocityY = 0;
  },
  loadLevel(level) {
    startLevel(level, false);
  },
};
