"""A desk-scale moon bridge in CadQuery. AI-assisted study by Vanilla99.
Standalone demonstration. All dimensions in mm. No installation geometry.
Run "python arch_demo.py" to write a new STEP file in the current directory,
or open in a CadQuery editor with show_object(). Tested in CadQuery 2.8.0.
"""
from math import cos, sin, pi, sqrt, hypot, isclose
from pathlib import Path
import cadquery as cq


def design(width, distance, height):
    """Eye at (0,-distance,height), looking at the origin. Mirror at z=0."""
    a = width / 2
    if min(a, distance, height) <= 0:
        raise ValueError("Width, distance and eye height must be positive.")
    L = hypot(distance, height)
    c = distance / L
    k = height / L**2
    b = a / hypot(c, k * a)    # correct for the change of depth across the face
    if height <= b:
        raise ValueError("The eye must be above the crown for this view.")
    return a, b, c, k


def plate(a, b, rim=9, thickness=2):
    """Simple rectangular example with a true upper half-ellipse in XZ."""
    w = a + 2 * rim
    z = b + rim
    arc = cq.Edge.makeEllipse(a, b, (0, 0, 0), (0, -1, 0), (1, 0, 0), 0, 180)
    chain = [(a, 0, 0), (w, 0, 0), (w, 0, z), (-w, 0, z),
             (-w, 0, 0), (-a, 0, 0)]
    lines = [cq.Edge.makeLine(p, q) for p, q in zip(chain, chain[1:])]
    outline = cq.Wire.assembleEdges([arc, *lines])
    body = cq.Solid.extrudeLinear(outline, [], (0, thickness, 0))
    # A wrong half of an ellipse can also give a closed wire.
    assert arc.positionAt(0.5).z > 0
    assert isclose(body.Volume(), (2*w*z - pi*a*b/2) * thickness, rel_tol=1e-7)
    return body


def projection_test(a, b, c, k):
    """Project the front edge and its virtual continuation. No occlusion."""
    v0 = k * a**2 / c
    radius = hypot(a, v0)
    err = 0
    for step in range(720):
        t = step * 2 * pi / 720
        x, z = a * cos(t), b * sin(t)
        u, v = x / (1 - k*z), c*z / (1 - k*z)
        err = max(err, abs(hypot(u, v - v0) - radius))
    return err


width, distance, height = 44.8, 480, 360
a, b, c, k = design(width, distance, height)
example = plate(a, b)
assert projection_test(a, b, c, k) < 1e-8
if "show_object" in globals():
    show_object(example)
elif __name__ == "__main__":
    print(f"Simple rise {a/c:.4f} mm  |  Pinhole rise {b:.4f} mm")
    print(f"Front run to see the inner arc at least {distance*b/(height+b):.2f} mm")
    print(f"Rear run through its crown at least {distance*b/(height-b):.2f} mm")
    destination = Path("Moon-arch-study.step")
    if destination.exists():
        raise FileExistsError("Move the existing example STEP before exporting.")
    cq.exporters.export(example, str(destination))
