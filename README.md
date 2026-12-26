# Jugaad

Eight physics puzzles: get the ball into the bucket with a plank, a clothes line, a fan and a goat.

**Play it: https://shineyrbl-byte.github.io/jugaad/**

![Jugaad](screenshot.png)

## How to play

Drag the things onto the board, tap one to turn it, and let go of the ball. Planks roll it, clothes lines bounce it, fans blow it and goats kick it. After three tries the game will show you one way.

## How it works

The physics is in `logic.js`. The tests play one full answer for every puzzle, and check that none of them solves itself.

## Run it

Plain HTML, CSS and JavaScript, with no build step and no keys.

```
npm test
npm run dev   # http://localhost:4190
```
