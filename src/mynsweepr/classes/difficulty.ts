import { EventEmitter } from "@angular/core";

/**
 * Represents the difficulty settings for the Minesweeper game, including the type, width, and height of the game board.
 * It provides event emitters to notify subscribers when any of these properties change, allowing for dynamic updates in the game state.
 */
export class Difficulty {
  /** Emitted when the difficulty type changes. */
  typeChanged: EventEmitter<string>;
  private typeField: string = "9"; // Default value
  /** 
   * Gets the difficulty type. 
  */
  public get type(): string {
    return this.typeField;
  }
  public set type(value: string) {
    if (this.typeField !== value) {
      this.typeField = value;
      this.typeChanged.emit(value);
    }
  }

  /** Emitted when the game board width changes. */
  widthChanged: EventEmitter<number>;
  private widthField: number = 9; // Default value
  /**
   * Gets or sets the width of the game board. When set, it also checks if the width and height correspond to a standard difficulty type.
   * If they do, it updates the `type` property accordingly. If not, it sets the `type` to "?" to indicate a custom size.
   */
  public get width(): number {
    return this.widthField;
  }
  public set width(value: number) {
    if (this.widthField !== value) {
      this.widthField = value;
      if (value === 9 && this.height === 9 && this.type !== "9") {
        this.type = "9";
      } else if (value === 16 && this.height === 16 && this.type !== "16") {
        this.type = "16";
      } else if (value === 30 && this.height === 16 && this.type !== "30") {
        this.type = "30";
      } else if (this.type !== "?") {
        this.type = "?"; // Set to '?' if width is not a standard size
      }
      this.widthChanged.emit(value);
    }
  }

  /** Emitted when the game board height changes. */
  heightChanged: EventEmitter<number>;
  private heightField: number = 9; // Default value
  /**
   * Gets or sets the height of the game board. When set, it also checks if the width and height correspond to a standard difficulty type.
   * If they do, it updates the `type` property accordingly. If not, it sets the `type` to "?" to indicate a custom size.
   */
  public get height(): number {
    return this.heightField;
  }
  public set height(value: number) {
    if (this.heightField !== value) {
      this.heightField = value;
      if (value === 9 && this.width === 9 && this.type !== "9") {
        this.type = "9";
      } else if (value === 16 && this.width === 16 && this.type !== "16") {
        this.type = "16";
      } else if (value === 16 && this.width === 30 && this.type !== "30") {
        this.type = "30";
      } else if (this.type !== "?") {
        this.type = "?"; // Set to '?' if width is not a standard size
      }
      this.heightChanged.emit(value);
    }
  }

  constructor() {
    this.typeChanged = new EventEmitter<string>();
    this.widthChanged = new EventEmitter<number>();
    this.heightChanged = new EventEmitter<number>();
  }

  /**
   * Serializes the Difficulty instance to a JSON string, including its type, width, and height properties.
   * @returns A JSON string representation of the Difficulty instance.
   */
  toJSON() {
    return JSON.stringify({
      type: this.type,
      width: this.width,
      height: this.height,
    });
  }
}
