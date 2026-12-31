import type { Point } from "./math";

/** Measured from the renders. Position of every picture in the scene, in per cent: left, top, width, height. */
export const BOX: Record<string, number[]> = {"p1": [36.267, 64.333, 16.933, 15.0], "i1": [0.0, 0.0, 100.0, 100.0], "p2": [26.267, 45.167, 46.333, 16.417], "i2": [27.867, 56.667, 40.867, 6.75], "p3": [23.467, 45.167, 49.4, 33.75], "i3": [24.4, 52.583, 46.533, 27.583], "p4": [58.067, 63.083, 17.267, 18.75], "i4": [59.067, 65.0, 15.8, 16.5], "p5": [47.933, 65.5, 10.933, 13.417], "i5": [52.2, 66.5, 6.067, 11.833], "p6": [60.0, 62.917, 15.933, 16.917], "i6": [63.2, 63.75, 12.2, 16.417], "p0": [34.333, 12.667, 31.533, 37.75], "o-dental": [34.067, 37.25, 19.067, 28.25], "h-dental": [38.8, 55.417, 19.133, 16.75], "o-repair": [17.867, 9.833, 64.267, 76.333], "h-repair": [28.333, 45.167, 37.6, 31.25], "o-restaurant": [17.867, 9.833, 64.267, 76.333], "h-restaurant": [27.4, 46.917, 35.0, 30.5], "o-bar": [33.8, 32.083, 18.867, 34.167], "h-bar": [38.0, 45.75, 32.267, 36.0], "o-cafe": [17.867, 9.833, 64.267, 76.333], "h-cafe": [28.2, 48.333, 31.933, 27.583], "o-cottage": [17.867, 9.833, 64.267, 76.333], "h-cottage": [28.6, 49.417, 35.4, 29.0], "o-beauty": [17.867, 9.833, 64.267, 76.333], "h-beauty": [28.533, 48.417, 35.267, 33.833]};

/** Corners of the two prints in the lid, as parts of the picture, clockwise from top left. */
export const LID: Point[][] = [[[0.3565, 0.1505], [0.5119, 0.1631], [0.4985, 0.3738], [0.352, 0.3627]], [[0.488, 0.1511], [0.6441, 0.1385], [0.6485, 0.3521], [0.5015, 0.3633]]];


/** Where each cutout lies over the photo it was cut from, as parts of the photo: left, top, width, height. */
export const CUT = [[-0.0334, 0.1586, 1.0663, 0.8506], [-0.0754, 0.0698, 1.1124, 0.9841]];

/** The left outline of Ani's cutout in twelve steps from the top of her head down, as parts of the photo's width. The big word of the opening ends before it. */
export const EDGE = [0.424, 0.4, 0.389, 0.391, 0.357, 0.102, -0.017, -0.033, -0.033, -0.033, 0.174, 0.175];
