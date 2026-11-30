import { Difficulty } from "./index.js";
import { EventEmitter } from "@angular/core";

export class Scoreboard {
  /** The number of mines remaining on the board. */
  minesRemaining: number;
  /** The date part of the time elapsed. */
  datePart: string;
  /** The elapsed time as a string in "HH:mm:ss" format. */
  timeElapsed: string;
  /** The current high score as a string in "HH:mm:ss" format. */
  highScore: string;
  /** A map of high scores for different difficulties. */
  highScores: { [key: string]: string };
  /** An event emitter for notifying when the high score changes. */
  highScoreChanged: EventEmitter<string>;

  constructor() {
    this.minesRemaining = 0;
    this.datePart = "1970-01-01T";
    this.timeElapsed = "00:00:00";
    this.highScore = "--:--:--";
    this.highScores = {};
    this.highScoreChanged = new EventEmitter<string>();
    this.loadScores();
  }
  /**
   * Saves the elapsed time for the specified difficulty if it's a new high score.
   * @param difficulty The Difficulty instance for the board
   */
  saveElapsed(difficulty: Difficulty) {
    this.loadScores();
    const currentScore = this.highScores[JSON.stringify(difficulty)];
    const highScoreDate = new Date(`${this.datePart}${this.timeElapsed}Z`);
    const currentScoreDate = new Date(`${this.datePart}${currentScore ?? "23:59:59"}Z`);
    if (highScoreDate.valueOf() < currentScoreDate.valueOf()) {
      this.highScores[JSON.stringify(difficulty)] = this.timeElapsed;
      window.localStorage.setItem("high-scores", JSON.stringify(this.highScores));
      this.highScore = this.timeElapsed;
      this.highScoreChanged.emit(this.timeElapsed);
    }
  }
  /**
   * Loads the high scores from local storage and updates the highScores property.
   */
  loadScores() {
    this.highScores = JSON.parse(window.localStorage.getItem("high-scores") ?? "{}") ?? {};
  }
}
