import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";

/**
 * The ITimer interface defines the contract for a timer service that can be used to track elapsed time in an application. 
 * It provides properties to observe the running state and elapsed time, as well as methods to start, stop, and reset the timer.
 */
export interface ITimer {
  /**
   * An observable that emits a boolean value indicating whether the timer is currently running.  
   */
  running: Observable<boolean>;
  /**
   * An observable that emits a string representing the elapsed time in the format "HH:mm:ss".
   */
  elapsed: Observable<string>;
  /**
   * Starts the timer and returns a unique identifier for the timer instance. If the timer is already running, it will not start a new instance.
   * @returns A unique identifier for the timer instance.
   */
  start(): number;
  /**
   * Stops the timer associated with the given identifier. If the timer is not running, this method has no effect.
   * @param id The unique identifier of the timer instance to stop.
   */
  stop(id: number): void;
  /**
   * Resets the timer to its initial state, clearing any elapsed time and stopping the timer if it is running.
   */
  reset(): void;
  /**
   * Updates the elapsed time based on the current time and the start time of the timer. This method is called internally by the timer service 
   * to keep the elapsed time accurate.
   */
  start(): number;
  /**
   * 
   * @param id The unique identifier for the timer instance.
   */
  stop(id: number): void;
  /**
   * Resets the timer to its initial state, clearing any elapsed time and stopping the timer if it is running.
   */
  reset(): void;
}

/**
 * The Timer class implements the ITimer interface and provides a concrete implementation of a timer service. 
 * It uses RxJS BehaviorSubjects to manage the running state and elapsed time, allowing other components to subscribe to these observables and 
 * react to changes in the timer's state. The timer can be started, stopped, and reset, and it formats the elapsed time as a string in "HH:mm:ss" format.
 */
@Injectable({
  providedIn: "root",
})
export class Timer implements ITimer {
  private elapsedSource: BehaviorSubject<string>;
  /**
   * An observable that emits a string representing the elapsed time in the format "HH:mm:ss".
   * Components can subscribe to this observable to receive updates on the elapsed time as the timer runs.
   * The elapsed time is updated every 500 milliseconds while the timer is running.
   */
  public elapsed: Observable<string>;
  private runningSource: BehaviorSubject<boolean>;
  /**
   * An observable that emits a boolean indicating whether the timer is currently running.
   * Components can subscribe to this observable to receive updates on the timer's running state.
   */
  public running: Observable<boolean>;
  private timeFormatter: Intl.DateTimeFormat;
  private offsetAtEpoch: number = new Date(0).getTimezoneOffset() * 60000;
  private zeroTime: string;
  private started: number = Date.now();
  private timerId = -1;
  constructor() {
    this.timeFormatter = new Intl.DateTimeFormat("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    } as Intl.DateTimeFormatOptions);
    this.zeroTime = this.timeFormatter.format(this.offsetAtEpoch).replace(/^24/, "00");
    this.elapsedSource = new BehaviorSubject<string>(this.zeroTime);
    this.elapsed = this.elapsedSource.asObservable();
    this.runningSource = new BehaviorSubject<boolean>(false);
    this.running = this.runningSource.asObservable();
  }
  /**
   * Starts the timer.
   * @returns The unique identifier of the timer instance.
   */
  start(): number {
    if (typeof this.timerId === "undefined" || this.timerId === -1) {
      this.started = Date.now();
      this.timerId = window.setInterval(() => this.updateElapsed(), 500);
      this.runningSource.next(true);
    }
    return this.timerId;
  }
  /**
   * Updates the elapsed time based on the current time and the start time of the timer. This method is called internally by the timer service
   * to keep the elapsed time accurate. It calculates the elapsed milliseconds since the timer started, formats it as a string in "HH:mm:ss" format,
   * and emits the updated value through the elapsed observable.
   */
  updateElapsed(): void {
    const elapsedMs = Date.now() - this.started;
    this.elapsedSource.next(
      this.timeFormatter.format(this.offsetAtEpoch + elapsedMs).replace(/^24/, "00"),
    );
  }
  /**
   * Stops the timer with the specified identifier.
   * @param timerId The unique identifier of the timer instance to stop.
   */
  stop(timerId: number): void {
    window.clearInterval(timerId);
    this.timerId = -1;
    this.runningSource.next(false);
  }
  /**
   * Resets the timer to its initial state, clearing any elapsed time and stopping the timer if it is running.
   */
  reset(): void {
    if (this.timerId !== -1) {
      this.stop(this.timerId);
    }
    this.elapsedSource.next(this.zeroTime);
  }
}
