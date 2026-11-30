import { EventEmitter } from "@angular/core";
/**
 * Represents a single cell in the Minesweeper game board.
 */
export class Minecell {

  /**
   * An event emitter that notifies subscribers when the `isHidden` property changes.
   * This allows components to react to changes in the visibility of the cell, such as updating the UI.
   */
  isHiddenChanged: EventEmitter<Minecell>;

  private isHiddenField: boolean = true;
  /**
   * Gets or sets the visibility state of the cell. If `true`, the cell is hidden; if `false`, the cell is revealed.
   */
  public get isHidden(): boolean {
    return this.isHiddenField;
  }
  public set isHidden(value: boolean) {
    if (this.isHiddenField !== value) {
      this.isHiddenField = value;
      if (this.isHiddenChanged) {
        this.isHiddenChanged.emit(this);
      }
    }
  }

  /**
   * An event emitter that notifies subscribers when the `hasFlag` property changes.
   * This allows components to react to changes in the flag state of the cell, such as updating the UI.
   */
  hasFlagChanged: EventEmitter<Minecell>;
  private hasFlagField: boolean = false;
  /**
   * Gets or sets the flag state of the cell. If `true`, the cell has a flag; if `false`, it does not.
   */
  public get hasFlag(): boolean {
    return this.hasFlagField;
  }
  public set hasFlag(value: boolean) {
    if (this.hasFlagField !== value) {
      this.hasFlagField = value;
      if (this.hasFlagChanged) {
        this.hasFlagChanged.emit(this);
      }
    }
  }

  /**
   * An event emitter that notifies subscribers when the `isActive` property changes.
   * This allows components to react to changes in the active state of the cell, such as updating the UI.
   */
  isActiveChanged: EventEmitter<Minecell>;
  private isActiveField: boolean = false;
  /**
   * Gets or sets the active state of the cell. If `true`, the cell is currently active (selected); if `false`, it is not.
   * When the active state changes, the `isActiveChanged` event emitter is triggered to notify subscribers of the change.
   */
  public get isActive(): boolean {
    return this.isActiveField;
  }
  public set isActive(value: boolean) {
    if (this.isActiveField !== value) {
      this.isActiveField = value;
      if (this.isActiveChanged) {
        this.isActiveChanged.emit(this);
      }
    }
  }

  /**
   * Gets or sets the index of the cell in the game board.
   */
  index: number = -1;
  /**
   * Gets or sets the value of the cell. A negative value indicates that the cell contains a mine, 
   * while a non-negative value indicates the number of adjacent mines.
   */
  value: number = 0;
  /**
   * Gets or sets the x-coordinate of the cell in the game board.
   */
  x: number = -1;
  /**
   * Gets or sets the y-coordinate of the cell in the game board.
   */
  y: number = -1;

  /**
   * Gets the number of adjacent mines for the cell, if it is not a mine.
   */
  get nearby(): number | null {
    return this.value >= 0 ? this.value : null;
  }
  /**
   * Determines whether the cell contains a mine based on its value.
   * @returns `true` if the cell contains a mine (value < 0); otherwise, `false`.
   */
  get hasMine(): boolean {
    return this.value < 0;
  }

  constructor(cell?: Partial<Minecell>) {
    if (cell) {
      this.isHidden = typeof cell.isHidden === "boolean" ? cell.isHidden : true;
      this.hasFlag = typeof cell.hasFlag === "boolean" ? cell.hasFlag : false;
      this.index = cell.index ?? -1;
      this.value = cell.value ?? 0;
      this.x = cell?.x ?? -1;
      this.y = cell?.y ?? -1;
    }
    this.isHiddenChanged = new EventEmitter<Minecell>();
    this.hasFlagChanged = new EventEmitter<Minecell>();
    this.isActiveChanged = new EventEmitter<Minecell>();
  }
  /**
   * Gets the CSS classes for the cell based on its state.
   * @returns An object mapping class names to boolean values indicating whether the class should be applied.
   */
  get classes(): { [key: string]: boolean } {
    return {
      cell: true,
      hidden: this.isHidden,
      flag: this.hasFlag,
      active: this.isActive,
      nearby: !!this.nearby && !this.hasFlag,
      [`nearby-${this.nearby}`]: !!this.nearby,
      mine: this.hasMine && !this.hasFlag,
    };
  }
  /**
   * Determines whether the cell is a flagged mine.
   * @returns `true` if the cell has a flag and contains a mine; otherwise, `false`.
   */
  get isAFlaggedMine(): boolean {
    return this.hasFlag && this.hasMine && this.isHidden;
  }
  /**
   * Determines whether the cell is displayed and not a mine.
   * @returns `true` if the cell is not hidden and does not contain a mine; otherwise, `false`.
   */
  get isDisplayedAndNotAMine(): boolean {
    return !this.isHidden && !this.hasMine;
  }
}
