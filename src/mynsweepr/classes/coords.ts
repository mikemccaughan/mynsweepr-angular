import { EventEmitter } from "@angular/core";
/**
 * Represents a pair of coordinates (x, y) in a 2D space.
 * It provides event emitters to notify subscribers when the x or y values change, 
 * allowing for dynamic updates in the application state.
 */
export class Coords {
  /** Emitted when the coordinates change. */
  public coordsChanged: EventEmitter<Coords>;
  
  /** Emitted when the x-coordinate changes. */
  public xChanged: EventEmitter<number>;
  private xField: number;
  /** Gets the x-coordinate. */
  public get x(): number {
    return this.xField;
  }
  /** Sets the x-coordinate. */
  public set x(value: number) {
    if (this.xField !== value) {
      this.xField = value;
      if (this.xChanged) {
        this.xChanged.emit(value);
        this.coordsChanged.emit(this);
      }
    }
  }

  /** Emitted when the y-coordinate changes. */
  public yChanged: EventEmitter<number>;
  private yField: number;
  /** Gets the y-coordinate. */
  public get y(): number {
    return this.yField;
  }
  /** Sets the y-coordinate. */
  public set y(value: number) {
    if (this.yField !== value) {
      this.yField = value;
      if (this.yChanged) {
        this.yChanged.emit(value);
        this.coordsChanged.emit(this);
      }
    }
  }

  constructor(x?: number, y?: number) {
    this.xChanged = new EventEmitter<number>();
    this.yChanged = new EventEmitter<number>();
    this.coordsChanged = new EventEmitter<Coords>();
    this.xField = x ?? 0;
    this.yField = y ?? 0;
  }
}
