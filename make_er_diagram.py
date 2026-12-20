"""Generate docs/er-diagram.png from the real JPA entities / schema.

Relationships (from the actual JPA entities):
  MenuCategory 1:N MenuItem       (categoryId FK)
  Customer    1:N Reservation     (customerId FK)
  DiningTable 1:N Reservation     (tableId FK)
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

fig, ax = plt.subplots(figsize=(11.5, 8.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 80)
ax.axis("off")

def entity(x, y, w, h, title, fields, pk_fields=None, fk_fields=None):
    pk_fields = pk_fields or []
    fk_fields = fk_fields or []
    box = FancyBboxPatch((x, y), w, h,
                         boxstyle="round,pad=0.6,rounding_size=1.2",
                         linewidth=1.6, edgecolor="#1f3a5f",
                         facecolor="#eef4fb", mutation_aspect=1.0)
    ax.add_patch(box)
    ax.text(x + w/2, y + h - 5, title, ha="center", va="center",
            fontsize=11, fontweight="bold", color="#1f3a5f")
    ax.plot([x, x+w], [y + h - 9, y + h - 9], color="#1f3a5f", lw=1.0)
    # PK fields first
    rows = []
    for f in fields:
        mark = ""
        if f in pk_fields:
            mark = "  [PK]"
        elif f in fk_fields:
            mark = "  [FK]"
        rows.append("+ " + f + mark)
    text = "\n".join(rows)
    ax.text(x + 6, y + h - 15, text, ha="left", va="top",
            fontsize=8.6, fontfamily="monospace", color="#111827",
            linespacing=1.5)

# ---- Entity positions (x, y, w, h) ----
mc = (10, 30, 26, 22)   # MenuCategory
mi = (44, 50, 30, 22)   # MenuItem
dt = (10, 6, 24, 20)    # DiningTable
cu = (44, 6, 26, 20)    # Customer
rs = (74, 24, 30, 24)   # Reservation

entity(*mc, "MenuCategory", [
    "categoryId (INT, AUTO_INCREMENT)",
    "categoryName (VARCHAR 100, UNIQUE)",
    "description (TEXT)",
    "active (BOOLEAN default true)",
    "createdAt (DATETIME)",
    "updatedAt (DATETIME)",
], pk_fields=["categoryId"])

entity(*mi, "MenuItem", [
    "menuItemId (INT, AUTO_INCREMENT)",
    "itemCode (VARCHAR 50, UNIQUE)",
    "itemName (VARCHAR 150)",
    "categoryId (INT) [FK]",
    "price (DECIMAL 10,2)",
    "dietaryLabel (VARCHAR 50)",
    "availabilityStatus (default 'AVAILABLE')",
    "createdAt (DATETIME)",
    "updatedAt (DATETIME)",
], pk_fields=["menuItemId"], fk_fields=["categoryId"])

entity(*dt, "DiningTable", [
    "tableId (INT, AUTO_INCREMENT)",
    "tableNumber (VARCHAR 20, UNIQUE)",
    "seatingCapacity (INT)",
    "sectionName (VARCHAR 50)",
    "tableStatus (default 'AVAILABLE')",
    "createdAt (DATETIME)",
    "updatedAt (DATETIME)",
], pk_fields=["tableId"])

entity(*cu, "Customer", [
    "customerId (INT, AUTO_INCREMENT)",
    "customerName (VARCHAR 150)",
    "phone (VARCHAR 30)",
    "email (VARCHAR 150)",
    "notes (TEXT)",
    "createdAt (DATETIME)",
    "updatedAt (DATETIME)",
], pk_fields=["customerId"])

entity(*rs, "Reservation", [
    "reservationId (INT, AUTO_INCREMENT)",
    "reservationCode (VARCHAR 50, UNIQUE)",
    "customerId (INT) [FK]",
    "tableId (INT) [FK]",
    "reservationDate (DATE)",
    "startTime (TIME)",
    "endTime (TIME)",
    "guestCount (INT)",
    "status (default 'BOOKED')",
    "specialRequest (TEXT)",
    "createdAt (DATETIME)",
    "updatedAt (DATETIME)",
], pk_fields=["reservationId"], fk_fields=["customerId", "tableId"])

def arrow(start, end, label):
    x1, y1 = start[0] + start[2], start[1] + start[3]/2
    x2, y2 = end[0], end[1] + end[3]/2
    arr = FancyArrowPatch((x1, y1), (x2, y2),
                          arrowstyle="-|>", mutation_scale=14,
                          linewidth=1.5, color="#b45309",
                          shrinkA=2, shrinkB=2,
                          connectionstyle="arc3,rad=0.0")
    ax.add_patch(arr)
    mx, my = (x1+x2)/2, (y1+y2)/2
    ax.text(mx+2, my+4, label, fontsize=8.5, fontweight="bold",
            color="#b45309", ha="left", va="bottom",
            bbox=dict(boxstyle="round,pad=0.2", fc="white", ec="#b45309", lw=0.8))

# MenuCategory 1:N MenuItem
arrow(mc, mi, "1:N")
# Customer 1:N Reservation
arrow(cu, rs, "1:N")
# DiningTable 1:N Reservation
arrow(dt, rs, "1:N")

# Title
ax.text(50, 77, "Entity Relationship Diagram - Restaurant Table Reservation and Menu Management System",
        ha="center", va="center", fontsize=13, fontweight="bold", color="#1f3a5f")
ax.text(50, 70.5, "JPA entities mapped to MySQL 8.0+ InnoDB tables.  PK = primary key,  FK = foreign key.",
        ha="center", va="center", fontsize=9, color="#4b5563")

plt.tight_layout(pad=1.0)
plt.savefig("docs/er-diagram.png", dpi=200, bbox_inches="tight", facecolor="white")
print("saved docs/er-diagram.png")
