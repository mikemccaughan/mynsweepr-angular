import { Component, OnInit, Input, ElementRef, ChangeDetectionStrategy, Inject } from "@angular/core";
import { MynsweeprService } from "@mynsweepr/mynsweepr.service";
import { BoardState, Direction, Minecell } from "@classes";

/**
 * MinecellComponent is responsible for rendering a single cell in the Minesweeper game board. 
 * It handles user interactions such as clicks, double-clicks, right-clicks, and keyboard events to 
 * reveal cells, flag them, or navigate through the board. The component subscribes to the game state 
 * from the MynsweeprService to update its display based on the current state of the game.
 */
@Component({
  selector: "app-minecell",
  templateUrl: "./minecell.component.html",
  styleUrls: ["./minecell.component.sass"],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MinecellComponent implements OnInit {
  private cellField: Minecell = new Minecell();

  @Input()
  public get cell(): Minecell {
    return this.cellField;
  }
  public set cell(value: Minecell) {
    if (this.cellField !== value) {
      this.cellField = value;
      this.cellField.isActiveChanged.subscribe((cell: Minecell) => {
        if (cell.isActive && this.button) {
          this.button.nativeElement.querySelector("button").focus();
        }
      });
    }
  }

  private board: BoardState = new BoardState();
  private needToUpdateState: boolean = true;

  constructor(
    @Inject(MynsweeprService)
    private boardSvc: MynsweeprService,
    private button: ElementRef,
  ) {
    this.boardSvc.board.subscribe((board: BoardState) => {
      this.board = board;
      this.needToUpdateState && this.updateState();
    });
  }

  ngOnInit() { }

  updateState() {
    // get currrent cell
    if (this.cell && this.board?.mineboard?.activeCoords && this.boardSvc) {
      if (
        this.board.mineboard.activeCoords.x === this.cell.x &&
        this.board.mineboard.activeCoords.y === this.cell.y &&
        !this.cell.isActive
      ) {
        this.boardSvc.activateCell(this.board, this.cell);
      }
    }
    this.needToUpdateState = false;
  }

  cellClick(event: MouseEvent, cell: Minecell) {
    event.preventDefault();
    this.needToUpdateState = true;
    this.boardSvc.activateCell(this.board, cell);
    this.boardSvc.showCell(this.board, cell);
  }

  cellDblClick(event: MouseEvent, cell: Minecell) {
    event.preventDefault();
    this.needToUpdateState = true;
    this.boardSvc.activateCell(this.board, cell);
    this.boardSvc.showSurroundingCells(this.board, cell);
  }

  cellRightClick(event: MouseEvent, cell: Minecell) {
    event.preventDefault();
    this.needToUpdateState = true;
    this.boardSvc.activateCell(this.board, cell);
    if (cell.isHidden) {
      this.boardSvc.flagCell(this.board, cell);
    }
  }

  cellKeyup(event: KeyboardEvent, cell: Minecell) {
    event.preventDefault();
    this.needToUpdateState = true;
    this.boardSvc.activateCell(this.board, cell);
    switch (event.key) {
      case " ":
      case "Space":
      case "Enter":
        console.log("showing the cell...");
        this.boardSvc.showCell(this.board, cell);
        break;
      case "f":
      case "F":
      case "Add":
        if (cell.isHidden) {
          console.log("flagging the cell...");
          this.boardSvc.flagCell(this.board, cell);
        }
        break;
      case "r":
      case "R":
      case "Subtract":
        console.log("showing surrounding cells...");
        this.boardSvc.showSurroundingCells(this.board, cell);
        break;
      case "w":
      case "W":
      case "ArrowUp":
      case "Up":
      case "8":
        console.log("moving active cell one cell up...");
        this.boardSvc.moveActiveCell(this.board, Direction.Up);
        break;
      case "a":
      case "A":
      case "ArrowLeft":
      case "Left":
      case "4":
        console.log("moving active cell one cell left...");
        this.boardSvc.moveActiveCell(this.board, Direction.Left);
        break;
      case "d":
      case "D":
      case "ArrowRight":
      case "Right":
      case "6":
        console.log("moving active cell one cell right...");
        this.boardSvc.moveActiveCell(this.board, Direction.Right);
        break;
      case "s":
      case "S":
      case "ArrowDown":
      case "Down":
      case "2":
        console.log("moving active cell one cell down...");
        this.boardSvc.moveActiveCell(this.board, Direction.Down);
        break;
    }
    this.needToUpdateState = true;
  }
}
