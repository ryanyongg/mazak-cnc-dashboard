# Mazak CNC Monitoring Dashboard

A web dashboard for a Mazak CNC machine at a precision machining company. It shows the **tool in use**, the **program being run** and the **exact lines being executed**, the machine's status, and a **live CCTV feed** of the machine. It refreshes every second and can be opened from laptops and phones on the factory network.

Built during my 12-week internship (Diploma in AI & Data Engineering, Nanyang Polytechnic).

> **Note:** This repository is a project overview for my portfolio and contains only the dashboard frontend. Backend code, machine data and anything confidential are not published. Where a confidential file is part of how the system works, a made-up example is shown instead.

---

## Why it was built

The company had no dashboard for their Mazak machine. When a program was run to machine a part, they could not see:

- **which tool was being used**
- **which program was being run**

This dashboard gives them one place to see what is being run and done on the machine.

## What the dashboard shows

| Section | What it shows |
|---|---|
| **Tool In Use** | The tool currently being used by the machine |
| **CCTV** | A live camera feed of the machine, placed between "Tool In Use" and "Program Context" |
| **Program Context** | The program being run, with **±10 lines** around the block currently being executed |
| **Machine status** | Program and position data (PRO, POS and MPOS) read from the controller |

- Data refreshes every **1 second**
- Works on any device on the same LAN (tested on laptop and mobile)
- CCTV tested on **Chrome, Edge, Firefox and Safari**

## How it works

The system has three main parts: a **C++ program** that reads data from the Mazak machine, a **Python server**, and a **React + Vite frontend**. A separate **go2rtc** gateway streams the CCTV camera into the dashboard.

```mermaid
flowchart LR
    M[Mazak CNC machine] --> C[C++ program<br/>runs every 1 second]
    C -->|tool data| T[(output.txt)]
    C -->|machine status| S[(status output<br/>PRO, POS, MPOS)]
    T --> P[Python server]
    S --> P
    P -->|finds program by WNO| F[(Program folders<br/>incl. UNC paths)]
    P --> R[React + Vite dashboard]
    CAM[IP camera] -->|RTSP| G[go2rtc gateway] -->|WebRTC| R
```

1. **C++ program** connects to the Mazak machine and runs in a loop every second. It writes tool data to `output.txt` and machine status to a separate output used by the dashboard.
2. **Python server** reads these outputs. Using the program number (**WNO**) it finds the program file, and using the current block number (**BNO**) it pulls out the lines around the block being run.
3. **React + Vite frontend** polls the server every second and displays everything.
4. **go2rtc** converts the camera's RTSP stream into WebRTC so it can play directly in the browser.

### Example: tool data file (made-up values)

The real `output.txt` contains the company's machine data, so it is not included. This is the kind of thing it holds, one line per tool:

```
Tool,1,Length:150.0000,UseTime:1200,LifeTime:0,LifeNumber:0,UseNumber:8
Tool,2,Length:0.0000,UseTime:0,LifeTime:0,LifeNumber:0,UseNumber:0
Tool,3,Length:98.2500,UseTime:340,LifeTime:0,LifeNumber:0,UseNumber:3
```

### Example: Program Context (made-up program)

Real part programs belong to the company and its customers, so they are not included. If the machine reports program number `1234` at block `5`, the server opens program 1234 and returns the lines around block 5 (shortened here; the real feature shows ±10 lines):

```
  3  G90 G54
  4  T1 M06
> 5  G00 X0 Y0      <- block currently being executed
  6  G43 H1 Z50.
  7  M03 S3000
```

If the program file can't be found, the dashboard still gets a structured response with a reason, instead of an empty value, so the screen doesn't break.

## Problems I fixed and how

| Problem | Solution |
|---|---|
| **Program numbers (WNO) looked wrong.** Numeric WNO values in memory mode looked like errors. | Checked the controller's real behaviour on the machine before changing anything, and confirmed the values were correct. |
| **Negative block numbers (BNO).** The controller sometimes returned negative BNO values, so the right line couldn't be found. | Read negative BNO values as **unsigned 16-bit** numbers before matching them to the program. |
| **Program files not found.** Program lookup failed because of wrong search paths. | Corrected the search paths and added support for **UNC (network) paths** across the configured folders. |
| **No response when context was missing.** | Program Context now always returns a structured response with a reason code, even when the file can't be resolved. |
| **Partial reads.** The server could read a file while the C++ program was still writing it. | Added **atomic writes**: write to a temporary file, then replace the real file in one step. |
| **Tool data mixed with status data.** | Kept `output.txt` tool-only (so existing workflows weren't broken) and added a separate machine status output for the dashboard. |
| **Unsafe tool length updates.** Tool length updates could overwrite the tool library file. | Updated only selected tool IDs, created a **backup** before overwriting, used **atomic replacement**, and combined approve → apply → auto-download into one workflow. |
| **Dashboard only worked on one computer.** | Moved the React/Vite frontend to the Windows machine-side PC, fixed PowerShell execution policy and PATH issues, bound Vite to the LAN, and fixed the API proxy routing. |
| **CCTV couldn't play in a browser.** The camera streams RTSP, which browsers don't play. | Set up **go2rtc** as an RTSP-to-WebRTC gateway on the LAN. |
| **Camera account lockouts.** Repeated RTSP logins risked locking the camera account. | Configured go2rtc to keep **one persistent RTSP session**. |
| **CCTV only worked on the host PC.** | Replaced `localhost` with the gateway's LAN IP, fixed RTSP port issues, and added Windows firewall rules. |

All changes were made without breaking the existing polling logic or data outputs, and were tested on the real machine.

## Testing

- End-to-end test of the data flow: C++ → Python → React
- Confirmed atomic writes stopped partial-read errors
- Checked WNO and negative BNO handling against real machine states
- Tested UNC path lookup for program files
- Confirmed a backup is made before the tool library is overwritten
- Tested the dashboard on multiple devices on the LAN
- Tested the CCTV stream on Chrome, Edge, Firefox and Safari

## Tech stack

| Part | Technology |
|---|---|
| Machine data | C++ (Mazak executable) |
| Server | Python |
| Frontend | React, Vite, Node.js / npm |
| CCTV | IP camera, RTSP, go2rtc, WebRTC |
| Platform | Windows machine-side PC, any browser on the LAN |

## Future improvements

- Look into occasional inconsistent data coming from the controller
- Make setup and configuration easier across different environments
- Add more analytics to the dashboard

## Frontend code

The [`frontend/`](frontend) folder contains the React + Vite dashboard:

```
frontend/
  src/App.jsx        Dashboard UI: Tool In Use, CCTV, Program Context, machine status
  src/api.js         API calls to the server
  client_api.py      Small Flask bridge that forwards /api requests to the machine-side server
  vite.config.js     LAN binding (0.0.0.0) and /api proxy
```

It can't show live data without the machine-side server and the Mazak machine, which are not published. Network addresses are set with environment variables instead of being written in the code (`VITE_CCTV_URL` for the CCTV stream, `MAZAK_SERVER_IP` for the server).

## What's not included

To protect the company, the following are not in this repository:

- Backend code (the C++ program and Python server)
- Mazak API files and login details
- Machine and network addresses
- Tool data, tool libraries and machine output files
- Customer part programs
- The company's name
