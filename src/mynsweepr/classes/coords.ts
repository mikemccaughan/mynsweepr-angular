import { type IEventEmitter } from ".";

export class CoordsEmitter implements IEventEmitter<Coords> {
  handle(e: Coords): void {};
  emit(e: Coords): void {
    dispatchEvent(new CustomEvent("coordsChanged", { detail: e }));
  }
}

export class NumberEmitter implements IEventEmitter<number> {
  handle(e: number): void {};
  emit(e: number): void {
    dispatchEvent(new CustomEvent("numberChanged", { detail: e }));
  }
}

  /**
 * Represents a pair of coordinates (x, y) in a 2D space.
 * It provides event emitters to notify subscribers when the x or y values change, 
 * allowing for dynamic updates in the application state.
 */
export class Coords {

  /** Emitted when the coordinates change. */
  public coordsChanged: IEventEmitter<Coords>;
  
  /** Emitted when the x-coordinate changes. */
  public xChanged: IEventEmitter<number>;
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
  public yChanged: IEventEmitter<number>;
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
    this.xChanged = new NumberEmitter();
    this.yChanged = new NumberEmitter();
    this.coordsChanged = new CoordsEmitter();
    this.xField = x ?? 0;
    this.yField = y ?? 0;
  }
}
