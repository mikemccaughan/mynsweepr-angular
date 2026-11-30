import { EventEmitter, Injectable } from "@angular/core";
import { DialogComponent } from "./dialog.component";

/**
 * Service to manage dialog components in the application.
 * It allows registering, opening, and closing dialogs by their unique identifiers.
 */
@Injectable({
  providedIn: "root",
})
export class DialogService {
  /**
   * A dictionary to hold registered dialog components, keyed by their unique identifiers.
   */
  public components: { [key: string]: DialogComponent } = {};

  /**
   * EventEmitter that emits when a dialog is closed, providing the closed DialogComponent instance.
   */
  public dialogClosed: EventEmitter<DialogComponent>;

  constructor() {
    this.dialogClosed = new EventEmitter<DialogComponent>();
  }

  /**
   * Registers a dialog component with the service.
   * @param id The ID of the dialog
   * @param component The DialogComponent to register
   */
  public register(id: string, component: DialogComponent): void {
    if (id == null) {
      throw new Error("id must be provided to the DialogService's register method");
    }
    if (component == null || !(component instanceof DialogComponent)) {
      throw new Error(
        "component of type DialogComponent must be provided to the DialogService's register method",
      );
    }
    this.components[id] = component;
    this.components[id].closed.subscribe((closedId: string) => {
      this.dialogClosed.emit(this.components[closedId]);
    });
  }

  /**
   * Opens a dialog by its unique identifier.
   * @param id The ID of the dialog to open
   */
  public open(id: string) {
    // close all dialogs
    this.closeAllExcept(id);
    // open this one
    if (!Reflect.has(this.components, id)) {
      throw new Error(
        `A dialog with the id "${id}" was not registered with the dialog service. Registered ids: ${Object.keys(this.components)?.join(", ")}`,
      );
    }
    this.components[id].open();
  }
  /**
   * Closes a dialog by its unique identifier.
   * @param id The ID of the dialog to close
   */
  public close(id: string) {
    this.components[id].close();
  }
  /**
   * Closes all registered dialogs.
   */
  public closeAll() {
    Object.keys(this.components).forEach((key) => this.close(key));
  }
  /**
   * Closes all registered dialogs except the one with the specified ID.
   * @param id The ID of the dialog to keep open
   */
  public closeAllExcept(id: string) {
    Object.keys(this.components)
      .filter((cid) => cid !== id)
      .forEach((key) => this.close(key));
  }
}
