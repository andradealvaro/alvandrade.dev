"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Play, X } from "lucide-react";
import { useContent } from "@/i18n/locale-context";

const CELL = 10;
const SNAKE_COLOR = "#10b981";
const FOOD_COLOR = "#6ee7b7";
const TICK_MS = 140;
const GAME_OVER_MS = 2300;
// How far a finger travels before it counts as a turn.
const SWIPE_PX = 18;

const DEATH_MESSAGES = [
  "> 404: Snake not found",
  "> Solid Snake got EATED >:(",
  "$ rm -rf snake.exe (segmentation fault)",
  "> Uncaught Error: Snake is not defined",
];

interface Point {
  x: number;
  y: number;
}

type Direction = "up" | "down" | "left" | "right";
type Mode = "auto" | "countdown" | "playing" | "gameover";

const DELTA: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function randomFood(cols: number, rows: number, snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  let food: Point;
  do {
    food = {
      x: Math.floor(Math.random() * cols),
      y: Math.floor(Math.random() * rows),
    };
  } while (occupied.has(`${food.x},${food.y}`));
  return food;
}

function freshGame(cols: number, rows: number) {
  const startX = Math.floor(cols / 2);
  const startY = Math.floor(rows / 2);
  const snake: Point[] = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];
  return {
    snake,
    direction: "right" as Direction,
    food: randomFood(cols, rows, snake),
  };
}

function chooseDirection(
  head: Point,
  food: Point,
  occupied: Set<string>,
  cols: number,
  rows: number,
  current: Direction
): Direction {
  const dx = food.x - head.x;
  const dy = food.y - head.y;

  const preferred: Direction[] = [];
  if (Math.abs(dx) >= Math.abs(dy)) {
    preferred.push(dx > 0 ? "right" : "left");
    preferred.push(dy > 0 ? "down" : "up");
  } else {
    preferred.push(dy > 0 ? "down" : "up");
    preferred.push(dx > 0 ? "right" : "left");
  }
  preferred.push(current, "up", "down", "left", "right");

  const safe = (dir: Direction) => {
    if (dir === OPPOSITE[current]) return false;
    const delta = DELTA[dir];
    const next = {
      x: (head.x + delta.x + cols) % cols,
      y: (head.y + delta.y + rows) % rows,
    };
    return !occupied.has(`${next.x},${next.y}`);
  };

  for (const dir of preferred) {
    if (safe(dir)) return dir;
  }
  return current;
}

const ARROW_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

// Laid out like the arrow keys of a keyboard.
const PAD = [
  { direction: "up", Icon: ChevronUp, place: "col-start-2" },
  { direction: "left", Icon: ChevronLeft, place: "col-start-1 row-start-2" },
  { direction: "down", Icon: ChevronDown, place: "col-start-2 row-start-2" },
  { direction: "right", Icon: ChevronRight, place: "col-start-3 row-start-2" },
] as const;

export function SnakeCanvas() {
  const { locale, ui } = useContent();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const gameRef = useRef<ReturnType<typeof freshGame> | null>(null);
  const dimsRef = useRef({ cols: 0, rows: 0 });
  const modeRef = useRef<Mode>("auto");
  // Turns waiting for the next ticks: two quick ones (up, then left) both count
  // instead of the second replacing the first.
  const turnsRef = useRef<Direction[]>([]);
  const swipeRef = useRef<Point | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const [mode, setMode] = useState<Mode>("auto");
  const [countdown, setCountdown] = useState(3);
  const [deathMessage, setDeathMessage] = useState("");
  const [maxLength, setMaxLength] = useState(0);
  // Touch controls open with the first game and stay until the player leaves,
  // so the page does not jump between one game and the next.
  const [padOpen, setPadOpen] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  function draw() {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const game = gameRef.current;
    if (!canvas || !ctx || !game) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = SNAKE_COLOR;
    game.snake.forEach((segment, index) => {
      const inset = index === 0 ? 0 : 1;
      ctx.fillRect(
        segment.x * CELL + inset,
        segment.y * CELL + inset,
        CELL - inset * 2 - 1,
        CELL - inset * 2 - 1
      );
    });

    ctx.fillStyle = FOOD_COLOR;
    ctx.fillRect(game.food.x * CELL + 2, game.food.y * CELL + 2, CELL - 4, CELL - 4);
  }

  function turn(next: Direction) {
    const game = gameRef.current;
    if (modeRef.current !== "playing" || !game) return;
    const turns = turnsRef.current;
    const last = turns.at(-1) ?? game.direction;
    if (next === last || next === OPPOSITE[last] || turns.length >= 2) return;
    turns.push(next);
  }

  function handlePlayerDeath(finalLength: number) {
    setMaxLength((prev) => Math.max(prev, finalLength));
    const messages = [
      ...DEATH_MESSAGES,
      `$ git blame snake.js -> ${locale === "en" ? "you" : "você"}`,
    ];
    setDeathMessage(messages[Math.floor(Math.random() * messages.length)]);
    modeRef.current = "gameover";
    setMode("gameover");

    timerRef.current = window.setTimeout(() => {
      const { cols, rows } = dimsRef.current;
      gameRef.current = freshGame(cols, rows);
      draw();
      modeRef.current = "auto";
      setMode("auto");
    }, GAME_OVER_MS);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctxRef.current = ctx;

    function setup() {
      const rect = container!.getBoundingClientRect();
      const cols = Math.max(10, Math.floor(rect.width / CELL));
      const rows = Math.max(10, Math.floor(rect.height / CELL));
      canvas!.width = cols * CELL;
      canvas!.height = rows * CELL;
      dimsRef.current = { cols, rows };
      gameRef.current = freshGame(cols, rows);
    }

    setup();
    draw();

    const interval = setInterval(() => {
      const currentMode = modeRef.current;
      if (currentMode !== "auto" && currentMode !== "playing") return;

      const { cols, rows } = dimsRef.current;
      const game = gameRef.current;
      if (!game) return;

      const occupied = new Set(game.snake.map((p) => `${p.x},${p.y}`));
      const direction =
        currentMode === "auto"
          ? chooseDirection(game.snake[0], game.food, occupied, cols, rows, game.direction)
          : (turnsRef.current.shift() ?? game.direction);

      const delta = DELTA[direction];
      const head = game.snake[0];
      const nextHead: Point = {
        x: (head.x + delta.x + cols) % cols,
        y: (head.y + delta.y + rows) % rows,
      };

      if (occupied.has(`${nextHead.x},${nextHead.y}`)) {
        if (currentMode === "auto") {
          gameRef.current = freshGame(cols, rows);
          draw();
        } else {
          handlePlayerDeath(game.snake.length);
        }
        return;
      }

      const ateFood = nextHead.x === game.food.x && nextHead.y === game.food.y;
      const newSnake = [nextHead, ...game.snake];
      if (!ateFood) newSnake.pop();

      gameRef.current = {
        snake: newSnake,
        direction,
        food: ateFood ? randomFood(cols, rows, newSnake) : game.food,
      };
      draw();
    }, TICK_MS);

    function handleKeyDown(event: KeyboardEvent) {
      if (modeRef.current !== "playing") return;
      const next = ARROW_TO_DIRECTION[event.key];
      if (!next) return;
      event.preventDefault();
      turn(next);
    }
    window.addEventListener("keydown", handleKeyDown);

    const resizeObserver = new ResizeObserver(() => {
      setup();
      draw();
    });
    resizeObserver.observe(container);

    return () => {
      clearInterval(interval);
      window.clearTimeout(timerRef.current);
      window.removeEventListener("keydown", handleKeyDown);
      resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setup/draw/game loop intentionally run once; live state is read via refs
  }, []);

  // Brings board and controls into view together once the game starts.
  useEffect(() => {
    if (mode !== "countdown" || !window.matchMedia("(pointer: coarse)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wrapperRef.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [mode]);

  function changeMode(next: Mode) {
    modeRef.current = next;
    setMode(next);
  }

  function countFrom(remaining: number) {
    if (remaining === 0) {
      changeMode("playing");
      return;
    }
    setCountdown(remaining);
    timerRef.current = window.setTimeout(() => countFrom(remaining - 1), 1000);
  }

  function handlePlayClick() {
    const { cols, rows } = dimsRef.current;
    gameRef.current = freshGame(cols, rows);
    turnsRef.current = [];
    draw();
    setPadOpen(true);
    changeMode("countdown");
    countFrom(3);
  }

  function handleExit() {
    window.clearTimeout(timerRef.current);
    setPadOpen(false);
    changeMode("auto");
  }

  function handleSwipeMove(event: PointerEvent) {
    const start = swipeRef.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? "right" : "left");
    else turn(dy > 0 ? "down" : "up");
    // The next turn counts from here, so one long drag can steer several times.
    swipeRef.current = { x: event.clientX, y: event.clientY };
  }

  const endSwipe = () => {
    swipeRef.current = null;
  };

  const controlClass =
    "flex items-center gap-1 rounded border border-slate-700 bg-slate-900/80 px-2 py-1 font-mono text-[10px] text-emerald-400 transition-colors hover:border-emerald-500/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 [@media(pointer:coarse)]:min-h-10 [@media(pointer:coarse)]:px-3 [@media(pointer:coarse)]:text-xs";

  return (
    <div ref={wrapperRef}>
      <div
        ref={containerRef}
        onPointerDown={(event) => {
          if (modeRef.current === "playing" && event.pointerType !== "mouse") {
            swipeRef.current = { x: event.clientX, y: event.clientY };
          }
        }}
        onPointerMove={handleSwipeMove}
        onPointerUp={endSwipe}
        onPointerCancel={endSwipe}
        className={`relative h-[220px] w-full overflow-hidden rounded-md border border-slate-800 bg-slate-950/90 ${
          mode === "playing" || mode === "countdown" ? "touch-none select-none" : ""
        }`}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />

        {mode !== "gameover" && mode !== "countdown" && (
          <div className="absolute right-2 top-2 flex gap-2">
            {mode === "auto" && (
              <button type="button" onClick={handlePlayClick} className={controlClass}>
                <Play size={11} />
                play
              </button>
            )}
            {(mode === "playing" || padOpen) && (
              <button type="button" onClick={handleExit} className={controlClass}>
                <X size={11} />
                {ui.snake.exit}
              </button>
            )}
          </div>
        )}

        <AnimatePresence>
          {mode === "countdown" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-slate-950/80"
            >
              <motion.span
                key={countdown}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="font-mono text-4xl font-bold text-emerald-400"
              >
                {countdown}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mode === "gameover" && (
            <motion.div
              initial={{ backgroundColor: "rgba(239,68,68,0)" }}
              animate={{
                backgroundColor: [
                  "rgba(239,68,68,0.85)",
                  "rgba(2,6,23,0.9)",
                  "rgba(239,68,68,0.5)",
                  "rgba(2,6,23,0.92)",
                ],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, times: [0, 0.15, 0.3, 1] }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center"
            >
              <p className="font-mono text-2xl font-bold tracking-widest text-red-500 [text-shadow:0_0_8px_rgba(239,68,68,0.8)]">
                GAME OVER
              </p>
              <p className="font-mono text-xs text-emerald-400">{deathMessage}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                {ui.snake.best}: {maxLength}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Touch controls: only on screens driven by a finger, and only once someone plays. */}
      {padOpen && (
        <div className="hidden pt-3 [@media(pointer:coarse)]:block">
          <div
            role="group"
            aria-label={ui.snake.controls}
            className="mx-auto grid w-fit touch-none select-none grid-cols-3 gap-2"
          >
            {PAD.map(({ direction, Icon, place }) => (
              <button
                key={direction}
                type="button"
                aria-label={ui.snake[direction]}
                // Turns on touch, without waiting for the finger to lift; a click
                // with no pointer behind it comes from a keyboard or screen reader.
                onPointerDown={() => turn(direction)}
                onClick={(event) => {
                  if (event.detail === 0) turn(direction);
                }}
                onContextMenu={(event) => event.preventDefault()}
                className={`${place} flex h-13 w-17 items-center justify-center rounded-lg border border-border bg-bg-subtle text-accent transition-[background-color,scale] duration-100 [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] active:scale-95 active:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
              >
                <Icon size={24} aria-hidden />
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-center text-[11px] text-fg-muted">{ui.snake.hint}</p>
        </div>
      )}
    </div>
  );
}
