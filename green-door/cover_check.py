"""Does a circular spacer stay behind a flat laser-cut part in front projection?
Example: python cover_check.py Arch-sample.dxf 8 63 --diameter 7.5 --margin 0.5

Install: python -m pip install ezdxf "shapely>=2"
Coordinates in millimetres from the lower left, looking at the FRONT.
Input is intentionally narrow: one sheet at Z=0, layer CUT only, one outer
boundary and disjoint through-holes, straight, closed LWPOLYLINEs, no blocks.
This demo does not flatten arcs, test strength, account for the laser kerf, or
model an oblique sightline. A positive result is a drawing check only.
Vanilla99, 2026. Original example developed with AI assistance.
"""
import argparse
from math import isfinite
import ezdxf
from ezdxf import units
from shapely.geometry import Point, Polygon
from shapely.ops import nearest_points

def load_panel(filename):
    doc = ezdxf.readfile(filename)
    if doc.units != units.MM:
        raise ValueError("Expected millimetres ($INSUNITS = 4)")
    rings = []
    for e in doc.modelspace():
        if (e.dxftype() != "LWPOLYLINE" or not e.closed or e.dxf.layer != "CUT"
            or e.dxf.elevation != 0 or tuple(e.dxf.extrusion) != (0,0,1)
            or e.has_arc or e.has_width or e.dxf.thickness != 0):
            raise ValueError("Use only flat, straight, zero-width, closed CUT polylines")
        xy = list(e.get_points("xy"))
        if len(xy) < 3 or not all(isfinite(float(t)) for q in xy for t in q):
            raise ValueError("Bad vertex data")
        p = Polygon(xy)
        if not p.is_valid or p.area <= 0:
            raise ValueError("Invalid or crossing polyline")
        rings.append(p)
    if not rings:
        raise ValueError("Expected at least one CUT polyline")
    rings.sort(key=lambda p:p.area, reverse=True)
    if not all(rings[0].contains_properly(h) for h in rings[1:]):
        raise ValueError("Expected one enclosing outer boundary")
    panel = Polygon(rings[0].exterior, [r.exterior for r in rings[1:]])
    if not panel.is_valid or not panel.exterior.is_simple:
        raise ValueError("Touching, overlapping or nested holes are not supported")
    return panel

def measure(panel,x,y,diameter=7.50,margin=.50):
    if not all(map(isfinite,(x,y,diameter,margin))) or diameter <= 0 or margin < 0:
        raise ValueError("Provide finite coordinates, a positive diameter and a non-negative margin")
    x0,y0,_,_=panel.bounds
    centre = Point(x+x0,y+y0)
    _,edge = nearest_points(centre, panel.boundary)
    distance = centre.distance(edge)
    inside = panel.contains(centre)
    remaining = (distance if inside else -distance) - diameter / 2
    return dict(inside=inside,edge=(edge.x-x0,edge.y-y0),remaining=remaining,
                meets_margin=inside and remaining >= margin-1e-8)

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path")
    parser.add_argument("x",type=float)
    parser.add_argument("y",type=float)
    parser.add_argument("--diameter",type=float,default=7.5)
    parser.add_argument("--margin",type=float,default=.5)
    a=parser.parse_args()
    p=load_panel(a.path)
    q=measure(p,a.x,a.y,a.diameter,a.margin)
    print("Net material area %.3f mm2" % p.area)
    print("Nearest boundary (%.3f, %.3f) mm" % q["edge"])
    if not q["inside"]:
        print("Centre is outside the retained material or on an edge.")
    else:
        print("Clearance after subtracting radius %+.3f mm" % q['remaining'])
    print("Requested margin met" if q['meets_margin'] else "Relocate or reduce diameter")

