# Akidz Device Day — Localhost MVP

This is the first working version of the Akidz interactive session system. It contains one complete session: **Be Loyal**.

The application runs locally on a Windows laptop. It provides:

- A host dashboard
- A clean projector display
- Four mobile teacher controllers
- The five-round React → Experience → Discover → Apply → Unite journey
- Age-specific challenges for Yellow, Blue, Red and Green
- Automatic and host-awarded points
- Saved session results
- A cumulative team leaderboard

No child accounts or personal information are used.

## Requirements

- Windows 10 or Windows 11
- Node.js 22 or later
- A modern browser
- All testing devices connected to the same Wi-Fi or laptop hotspot

There are no npm packages to install for this version.

## Start on Windows

1. Double-click `START_AKIDZ.bat`.
2. If Windows Firewall asks, allow Node.js on **Private networks**.
3. The home page opens at `http://localhost:4173`.
4. Select **Create Loyalty Room**.
5. Open the projector view from the host dashboard.
6. Teachers open the phone address printed in the black command window.
7. Teachers select **Join as Team**, enter the room code and choose their assigned colour.

The black command window must stay open while the session is running. Press `Ctrl+C` inside it to stop the server.

## Phone connection during localhost testing

`localhost` only works on the laptop itself. Teacher phones must use one of the network addresses printed by the server, for example:

```text
http://192.168.137.1:4173
```

All phones must be connected to the same network as the laptop. If the laptop creates a mobile hotspot, connect the phones to that hotspot for the local test.

Once the system is deployed publicly, teachers can use their own mobile data without joining the laptop hotspot.

## Projector setup

Recommended setup:

- Extend the Windows display.
- Keep the host dashboard on the laptop screen.
- Open the projector view in a second browser window.
- Move that window to the projector and select **Full Screen**.

Duplicate display also works, but the audience will see the host controls unless the host uses another device.

## Team assignments

| Team | Age group |
| --- | --- |
| Yellow | 7 years old |
| Blue | 8–9 years old |
| Red | 10 years old |
| Green | 11–12 years old |

## Saved data

Local session and leaderboard data is stored in:

```text
data/akidz-data.json
```

The file is created automatically after the first room is created. Keep a copy of it if the results need to be backed up before moving or replacing the project folder.

## Run tests

Double-click `TEST_AKIDZ.bat`, or run:

```powershell
node --test
```

## Current limitation

This is a localhost pilot. The laptop must remain running, and all participating devices must be able to reach the laptop over the same local network. Cloudflare hosting and D1 storage are intentionally deferred until the session experience has been tested.
