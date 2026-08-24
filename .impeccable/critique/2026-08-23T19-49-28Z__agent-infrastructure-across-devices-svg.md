---
target: agent-infrastructure-across-devices.svg
total_score: 26
p0_count: 0
p1_count: 2
timestamp: 2026-08-23T19-49-28Z
slug: agent-infrastructure-across-devices-svg
---
# Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 3 | Three planes are visible, but the active transaction is weakly localized. |
| 2 | Match system / real world | 2 | Endpoint-to-transport topology is not actually drawn. |
| 3 | User control and freedom | 3 | Static graphic; revocation is named but not shown in the flow. |
| 4 | Consistency and standards | 3 | Geometry and labels are consistent; 24x7 notation is slightly odd. |
| 5 | Error prevention | 2 | Connector routing creates a misleading architecture. |
| 6 | Recognition rather than recall | 3 | Core services are named, but microcopy carries too much proof. |
| 7 | Flexibility and efficiency | 2 | Fixed-size SVG clips in a direct 800x450 viewport. |
| 8 | Aesthetic and minimalist design | 2 | Too many cards and small annotations for an X image. |
| 9 | Error recovery | 3 | Audit and receipts are present but not connected to the transaction. |
| 10 | Help and documentation | 3 | Headline is strong; boundary explanation is too small. |
| **Total** | | **26/40** | **Promising, not final** |

# Anti-Patterns Verdict

Pass with caveats. It reads as a credible technical systems figure, but the grid paper, mono eyebrow, 01/02/03 bands, repeated icon cards, and blue/purple academic palette form a recognizable generated systems-poster grammar.

The deterministic scanner found one warning: Inter is treated as an overused font at SVG line 15. This is not a rendering defect. XML and both exported sizes are valid.

# Overall Impression

The thesis and three-plane hierarchy work. The biggest flaw is architectural: the endpoints are not visibly connected to the open transport spine, so the diagram does not prove the network it claims to show.

# What's Working

- The headline is strong and readable at 800x450.
- Managed cloud, open transport, and heterogeneous endpoints form a clear top-to-bottom model.
- Restrained color and square geometry feel technical rather than promotional.

# Priority Issues

## [P1] Topology contradicts the architecture

The dashed cloud connectors stop at the protocol bar, while endpoint agents do not connect upward. Only glasses, robot, and laptop have horizontal arrows; appliance and service appear disconnected.

Fix: connect every endpoint vertically to the transport spine, then overlay one distinct transaction path across selected endpoints.

## [P1] Technical proof disappears at X size

At 800x450, 12-16 px source labels become 6-8 px. The headline survives, but principal binding, queue semantics, vendor labels, footer boundary, and much of the workflow become texture.

Fix: remove most microcopy, enlarge the five essential service labels, and retain one short boundary statement.

## [P2] Connector crosses the section-label line

The x=214 dashed connector enters the line box between EDGE and PROTOCOL. It does not touch glyphs, but looks mechanically routed.

Fix: begin connectors below the label baseline or place the label outside the connector field.

## [P2] Managed Cloud is duplicated as a sixth card

The dark Managed / Cloud layer card sits inside a container already titled Managed Cloud Coordination Plane, so it reads as a sixth capability.

Fix: remove it and use the enclosing plane as the managed-cloud label.

## [P2] Template grammar is too visible

The eyebrow, numbered bands, decorative grid, and repeated cards compete with the actual topology.

Fix: remove at least two scaffold devices and let the network path carry the composition.

# Persona Red Flags

- Infrastructure engineer: cannot verify how endpoints attach to the protocol or whether horizontal arrows mean direct point-to-point execution.
- Security reviewer: sees least authority and receipts, but not where authorization is evaluated or how owner scope reaches execution.
- Mobile X reader: understands the headline and bands, but cannot read the supporting proof without zooming.

# Minor Observations

- Prefer 24/7 to 24x7.
- The dark workflow pill floats beneath only the center endpoints.
- The laptop highlight implies a primary actor without explanation.
- No visible clipping or text collision exists in the exported 1600x900 or resampled 800x450 PNG.

# Questions to Consider

1. Is the central story five managed services, or one governed transaction across heterogeneous runtimes?
2. Which three labels would still prove the claim if every annotation below 16 px disappeared?
