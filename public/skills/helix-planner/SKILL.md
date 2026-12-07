---
name: helix-planner
description: Use whenever the user asks for anything in AERO Flight Planner (Helix Aero) — missions, flights, survey zones, corridors, waypoints, obstacles, flight parameters, plan computation, quality check (GSD, overlap, density), KML import, export to DJI KMZ, sending to DJI Pilot or DJI Cloud, camera, layers, weather. Act through the helix MCP server, or the helix-cli command when the MCP tools are not loaded.
---

# Working in AERO Flight Planner

Flight Planner is driven through its own tools: the `helix` MCP server (`helix-cli mcp`) and the `helix-cli` command
expose the same catalogue. Use them for every action on the planner and carry the requested action through to the end.

- Never work around the application: no editing of its files or database, no script imitating the interface, no
  OS-level simulated clicks.
- If no dedicated tool exists for an action, drive the interface: `ui_map` returns what the window shows and the
  coordinates to click, `ui_input` clicks, drags, scrolls, types text or keys. Only as a last resort.
- The application must be running and signed in. The CLI needs the CLI add-on; MCP needs the Pro plan.
- Documentation: https://docs.helix.aero/cli/

## Check access first

```sh
helix-cli status            # does the application answer?
helix-cli app_status        # mission, active flight and element, camera, compute and QC state
helix-cli tools             # the tools and their one-line description
helix-cli help <tool>       # arguments of one tool
```

Use only the tools that `helix-cli tools` (or the MCP `tools/list`) lists: an older version of the application may lack
some of the tools below, and an unknown tool is refused.

CLI calls: `helix-cli <tool> --key value` (`--a.b v` nests, `--points "lat,lon lat,lon"`, a list repeats the flag:
`--paths a.kml --paths b.kml`), or `helix-cli <tool> '{json}'`. Output is JSON on stdout; an error is `CODE: message`
on stderr. Exit codes: 0 ok, 1 tool error, 2 usage, 3 application not reachable, 4 licence.

## The model: active flight, active element

A mission holds flights; a flight holds elements (zones, corridors, segments, facades, waypoints, a takeoff point). Most
tools act on the **active flight** (`flight_select`, `flight_add` makes the new one active) and on the **active
element** (`element_select`; `element_add` makes the new element active). Start with `app_status` or
`mission_geometry` to get ids. Coordinates are WGS84 degrees, distances in metres, angles in degrees.

## Which tool for which action

| Action | Tool |
|---|---|
| List, open, create a mission | `missions_list`, `mission_load`, `mission_create` |
| List, add, select flights | `flights_list`, `flight_add`, `flight_select` |
| Aircraft and sensor of a flight, rename it | `equipment_list`, then `flight_configure` (no sensor, no computation) |
| Create an aircraft or a sensor | `equipment_create` (copy with `fromId`, or blank with `type`) |
| Read the geometry with ids and vertices | `mission_geometry` |
| Draw a zone, corridor, segment, facade, waypoint, takeoff | `element_add` (polygon >= 3 points, corridor/segment >= 2, waypoint/takeoff 1) |
| Import zones from files | `kml_import` (KML, KMZ, GeoJSON, GPX; several files need the Pro plan) |
| No-fly areas | `obstruction_add`, `obstructions_import` |
| Edit geometry | `vertex_move`, `element_rename`, `element_delete`, `history` (undo / redo) |
| Flight parameters (altitude, GSD, speed, overlaps, direction, altitude mode…) | `params_get`, `params_set` |
| Compute the plan, read it again | `plan_compute`, `plan_get` (no recomputation) |
| Quality check | `qc_compute`, then `qc_view` to choose the metric shown |
| Split into several flights | `multiflight_split` (by time or distance; preview without `apply`), `zone_slice` (cut lines) |
| Edit waypoints one by one | `wayline_convert`, `profile_get` (gives `stripId` + `waypointIndex`), `waypoint_edit`, `waypoint_delete` |
| Export | `mission_export` (`kmz` DJI wayline, `kml` flight lines, `helix`) |
| Send to the drone | `cloud_push` (DJI Cloud), `lan_push` and `dji_bridge` (local bridge for DJI Pilot 2) |
| Camera on the globe | `camera_get`, `camera_set`, `camera_frame` (on an element or the whole mission) |
| Ground height, layers, weather | `terrain_at`, `layers_set`, `weather_get` |
| Show the user what you did | `capture --path view.png` (window) or `--view globe` (globe only) |
| No dedicated tool | `ui_map`, then `ui_input` |

## Typical sequence

1. `mission_create` (or `missions_list` + `mission_load`).
2. `equipment_list`, then `flight_configure` with the aircraft and sensor ids.
3. `element_add` or `kml_import` for the area; `obstruction_add` for no-fly areas.
4. `params_set` with only the keys to change; read back the clamped values it returns.
5. `plan_compute`, then `qc_compute` and check the result.
6. `mission_export`, `cloud_push` or `lan_push`.

## Things that trip agents up

- `params_set` refuses unknown keys and clamps values: use the values it returns, not the ones you sent. Some keys
  (takeoff, return-to-home, transit speed, finish action) apply to the whole flight, lidar keys to every task sharing
  the sensor.
- `multiflight_split` and `weather_get` return before the work is done: poll `plan_get` or call `weather_get` again.
- `profile_get`, `waypoint_edit` and `waypoint_delete` need a computed plan or a wayline.
- Every change shows on screen, is saved with the mission and can be undone with `history`. Tell the user what you
  changed.
- Code 3 means the application is closed or not signed in; code 4 means the licence lacks the add-on. Report it, do not
  retry in a loop.
