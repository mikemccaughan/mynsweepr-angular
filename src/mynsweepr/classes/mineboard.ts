import { EventEmitter } from "@angular/core";
import { Coords, Difficulty, Minecell } from "./index.js";

/**
 * Represents the game board for the Minesweeper game, containing a grid of cells and managing their state.
 */
export class Mineboard {
  /**
   * An event emitter that notifies subscribers when the number of remaining mines changes.
   */
  remainingChanged: EventEmitter<number>;

  /**
   * An event emitter that notifies subscribers when the active coordinates change.
   */
  activeCoordsChanged: EventEmitter<Coords>;

  /**
   * The `cells` property holds the array of `Minecell` instances that represent the individual cells on the Minesweeper game board.
   */
  cells: Minecell[] = [];

  /**
   * A two-dimensional array that organizes the `Minecell` instances by their x and y coordinates for easy access.
   * The first dimension represents the x-coordinate, and the second dimension represents the y-coordinate.
   */
  cellsByCoords?: Minecell[][] = [];

  /**
   * The `difficulty` property holds the configuration for the game board, including its width, height, and type.
   * It is used to determine the size of the board and the number of mines to place.
   */
  difficulty: Partial<Difficulty> = {};

  private activeCoordsField: Coords;

  /**
   * Gets or sets the active coordinates on the game board.
   */
  public get activeCoords(): Coords {
    return this.activeCoordsField;
  }
  public set activeCoords(value: Coords) {
    if (this.activeCoordsField.x !== value.x || this.activeCoordsField.y !== value.y) {
      this.activeCoordsField.x = value.x;
      this.activeCoordsField.y = value.y;
      if (this.activeCoordsChanged) {
        this.activeCoordsChanged.emit(this.activeCoords);
      }
    }
  }
  private cellsField: number[][] = [];
  constructor() {
    this.remainingChanged = new EventEmitter<number>();
    this.activeCoordsField = new Coords();
    this.activeCoordsChanged = new EventEmitter<Coords>();
  }
  private initialize(): void {
    const maxY = this.difficulty.height || 9;
    const maxX = this.difficulty.width || 9;
    this.cellsField = [];
    this.cellsByCoords = [];
    for (let y = 0; y < maxY; y++) {
      this.cellsField[y] = [];
      for (let x = 0; x < maxX; x++) {
        this.cellsField[y][x] = 0;
        this.cellsByCoords[x] = this.cellsByCoords[x] ?? [];
        this.cellsByCoords[x][y] = this.cellsByCoords[x][y] ?? null;
      }
    }
  }
  private generate(): void {
    const maxY = this.difficulty.height || 9;
    const maxX = this.difficulty.width || 9;
    const cellCount = maxY * maxX;
    const mineCount = Math.floor(cellCount / 6);
    const value = -(mineCount * 2);
    const isBetween = (val: number, min: number, max: number): boolean => val >= min && val <= max;
    for (let i = 0; i < mineCount; i++) {
      let x: number;
      let y: number;
      while (true) {
        x = Math.floor(Math.random() * maxX);
        y = Math.floor(Math.random() * maxY);
        if (0 <= this.cellsField[y][x]) {
          break;
        }
      }
      for (let m = -1; m < 2; m++) {
        for (let n = -1; n < 2; n++) {
          if (n === 0 && m === 0) {
            this.cellsField[y][x] = value;
          } else if (isBetween(y + n, 0, maxY - 1) && isBetween(x + m, 0, maxX - 1)) {
            this.cellsField[y + n][x + m]++;
          }
        }
      }
    }
  }
  private buildCells(): void {
    const maxY = this.difficulty.height || 9;
    const maxX = this.difficulty.width || 9;
    this.cells = [];
    let cellIndex = 0;
    for (let y = 0; y < maxY; y++) {
      for (let x = 0; x < maxX; x++) {
        const cell = this.createCell({
          x,
          y,
          value: this.cellsField[y][x],
          index: cellIndex,
        });
        this.cells[cellIndex] = cell;
        if (!Array.isArray(this.cellsByCoords)) {
          this.cellsByCoords = [];
        }
        if (!Array.isArray(this.cellsByCoords[x])) {
          this.cellsByCoords[x] = [];
        }
        if (!this.cellsByCoords?.[x]?.[y]) {
          this.cellsByCoords[x][y] = cell;
        }
        cellIndex++;
      }
    }
  }

  private sortCells(): void {
    const isNotSorted = this.cells.some((c, i) => c.index !== i);
    if (isNotSorted) {
      this.cells = this.cells.sort((a: Minecell, b: Minecell) => (a.index || 0) - (b.index || 0));
    }
  }

  private createCell(cell: Partial<Minecell>): Minecell {
    const newCell = new Minecell(cell);
    newCell.hasFlagChanged.subscribe(this.cellChanged.bind(this));
    newCell.isHiddenChanged.subscribe(this.cellChanged.bind(this));
    return newCell;
  }
  
  private cellChanged(cel: Minecell) {
    const minesRemaining =
      this.cells.filter((cell) => cell.hasMine).length -
      this.cells.filter((cell) => cell.hasFlag).length;
    this.remainingChanged.emit(minesRemaining);
  }
  
  /**
   * Builds the game board by initializing the cell grid, generating mines and their values, 
   * creating `Minecell` instances, and sorting them.
   * This method should be called after setting the `difficulty` property to ensure the board is constructed correctly.
   * It emits the `remainingChanged` event to notify subscribers of the initial number of remaining mines.
   * It also sets up the `cellsByCoords` array for easy access to cells by their coordinates.
   */
  public buildBoard(): void {
    this.initialize();
    this.generate();
    this.buildCells();
    this.sortCells();
  }

  /**
   * Retrieves a cell from the game board by its index or coordinates.
   * @param indexOrX The index number or x-coordinate of the cell to retrieve.
   * @param y The y-coordinate of the cell to retrieve.
   * @returns The `Minecell` instance at the specified coordinates, or `undefined` if it does not exist.
   */
  public getCell(indexOrX: number, y: number | undefined): Minecell | undefined {
    const maxX = this.difficulty.width || 9;
    const maxY = this.difficulty.height || 9;
    let x: number | undefined = undefined;
    let index: number | undefined = undefined;
    if (y === undefined) {
      index = indexOrX;
    } else {
      x = indexOrX;
    }
    if (
      typeof y === "number" &&
      y >= 0 &&
      y < maxY &&
      typeof x === "number" &&
      x >= 0 &&
      x < maxX
    ) {
      if (this.cellsByCoords?.[x]?.[y]) {
        return this.cellsByCoords[x][y];
      } else {
        return undefined;
      }
    } else if (typeof index === "number" && index >= 0 && index < this.cells.length) {
      return this.cells[index];
    }
    return undefined;
  }
  /**
   * Sets a cell on the game board by its index or coordinates.
   * @param indexOrX The index number or x-coordinate of the cell to set.
   * @param yOrCell The y-coordinate or the cell instance to set.
   * @param cell The cell instance to set.
   * @returns The `Mineboard` instance for chaining.
   */
  public setCell(
    indexOrX: number,
    yOrCell: number | Minecell | undefined,
    cell: Minecell | undefined,
  ): Mineboard {
    const maxX = this.difficulty?.width || 9;
    const maxY = this.difficulty?.height || 9;
    let x: number | undefined = undefined;
    let y: number | undefined = undefined;
    let index: number | undefined = undefined;
    if (yOrCell === undefined || yOrCell instanceof Minecell) {
      index = indexOrX;
      if (yOrCell instanceof Minecell) {
        cell = yOrCell;
      }
    } else {
      x = +indexOrX;
      y = +yOrCell;
    }
    if (
      typeof y === "number" &&
      y >= 0 &&
      y < maxY &&
      typeof x === "number" &&
      x >= 0 &&
      x < maxX &&
      cell instanceof Minecell
    ) {
      console.assert(cell instanceof Minecell, "Expected cell to be an instance of Minecell");
      if (this.cellsByCoords?.[x]?.[y]) {
        this.cellsByCoords[x][y] = cell;
        const cellIndex = cell.index;
        if (typeof cellIndex === "number" && cellIndex >= 0 && cellIndex < this.cells.length) {
          this.cells[cellIndex] = cell;
        } else {
          throw new Error(`Cell at coordinates (${x}, ${y}) does not have a valid index.`);
        }
      } else {
        throw new Error(`Cell at coordinates (${x}, ${y}) does not exist.`);
      }
    } else if (
      typeof index === "number" &&
      index >= 0 &&
      index < this.cells.length &&
      cell instanceof Minecell
    ) {
      this.cells[index] = cell;
    }

    return this;
  }
}
