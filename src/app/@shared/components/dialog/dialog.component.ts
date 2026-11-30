import {
  Component,
  OnInit,
  ElementRef,
  HostListener,
  output,
  input,
  ChangeDetectionStrategy,
} from "@angular/core";
import { DialogService } from "./dialog.service";
import { Utils } from "@classes/utils";

/**
 * Represents a dialog component that can be opened and closed, with support for dynamic content and event handling.
 * It integrates with the DialogService to manage dialog instances and provides methods for opening and closing the dialog.
 * The component also handles keyboard events, such as closing the dialog when the Escape key is pressed.
 */
@Component({
  selector: "app-dialog",
  templateUrl: "./dialog.component.html",
  styleUrls: ["./dialog.component.sass"],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DialogComponent implements OnInit {
  constructor(
    public dialogService: DialogService,
    public element: ElementRef,
  ) { }

  /** Gets the unique identifier for the dialog. */
  public readonly id = input<string>();
  /** Gets the title for the dialog. */
  public readonly title = input<string>();
  /** Gets the CSS classes for the dialog. */
  public readonly classes = input<{
    [key: string]: boolean;
  }>();

  /** Emitted when the dialog is closed. */
  public readonly closed = output<string>();

  /**
   * Handles the keyboard event when a key is released.
   * If the Escape key is pressed, the dialog will be closed.
   * @param event The keyboard event triggered when a key is released.
   */
  @HostListener("keyup", ["$event"])
  public dialogKeyup(event: KeyboardEvent) {
    if (event && event.key === "Escape") {
      this.close();
    }
  }

  /**
   * Stores the element that was focused before the dialog was opened, allowing focus 
   * to be restored when the dialog is closed.
   */
  public previouslyFocused: Element | null = null;

  /**
   * Initializes the dialog component and registers it with the DialogService using its unique identifier.
   * Throws an error if the dialog id is not defined.
   */
  ngOnInit() {
    const id = this.id() ?? "";
    if (!id) {
      throw new Error("Dialog id is not defined");
    }
    this.dialogService.register(id, this);
  }

  /**
   * Opens the dialog by setting the 'show' class to true and focusing on the first focusable element within the dialog.
   * Throws an error if the dialog classes are not defined.
   */
  open() {
    this.previouslyFocused = document.activeElement;
    const classes = this.classes();
    if (!classes) {
      throw new Error("Dialog classes are not defined");
    }
    classes['show'] = true;
    this.element.nativeElement.querySelector("a[href],input,button,select").focus();
  }

  /**
   * Closes the dialog by setting the 'show' class to false and restoring focus to the previously focused element.
   * Emits the 'closed' event with the dialog's id if the dialog was open before closing.
   * Throws an error if the dialog classes are not defined or if the dialog id is not defined.
   */
  close() {
    const classes = this.classes();
    if (!classes) {
      throw new Error("Dialog classes are not defined");
    }
    let wasOpen = classes['show'];
    classes['show'] = false;
    if (this.previouslyFocused && this.previouslyFocused instanceof HTMLElement) {
      this.previouslyFocused.focus();
    }
    if (wasOpen) {
      const id = this.id() ?? "";
      if (!Utils.isGood(id)) {
        throw new Error("Dialog id is not defined");
      }
      this.closed.emit(id);
    }
  }
}
