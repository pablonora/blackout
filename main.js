const { app, BrowserWindow, screen, Menu, Tray } = require("electron");
const path = require("path");
const fs = require("fs");

const CONFIG_PATH = path.join(app.getPath("userData"), "blackout-config.json");
const ARG_ACTION = {
    index: 0,
    values: {
        ON: 'on',
        OFF: 'off'
    }
};
const ARG_OPACITY = {
    index: 1
};

let overlays = [];
let tray = null;
let currentOpacity = 0.8;
let isOn = false;
/**
 * Display IDs are assigned by the underlying operating system (Windows, macOS, Linux)
 * and are subject to its display management system. When displays are added, removed,
 * or their configuration changes (e.g., changing primary display, mirroring displays),
 * the OS may reassign IDs to maintain consistency within its own system.
 * So using Labels for displays seems to be more consistent.
 */
let selectedDisplayLabel = null;

function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_PATH)) {
            const raw = fs.readFileSync(CONFIG_PATH, "utf-8");

            const data = JSON.parse(raw);
            if (data.selectedDisplayLabel) {
                selectedDisplayLabel = data.selectedDisplayLabel;
            }
            if (data.currentOpacity) {
                currentOpacity = data.currentOpacity;
            }
        }
    } catch (e) {
        console.error("Failed to load config:", e);
    }
}

function saveConfig() {
    try {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify({ selectedDisplayLabel, currentOpacity }));
    } catch (e) {
        console.error("Failed to save config:", e);
    }
}

function createOverlays(opacity) {
    removeOverlays(); // Clear any existing overlays
    const displays = screen.getAllDisplays();

    displays.forEach((display, i) => {
        if (display.label === selectedDisplayLabel) return; // Ignores selected monitor

        const win = new BrowserWindow({
            x: display.bounds.x,
            y: display.bounds.y,
            width: display.bounds.width,
            height: display.bounds.height,
            frame: false,
            transparent: true,
            alwaysOnTop: true,
            skipTaskbar: true,
            fullscreen: true,
            show: true,
        });

        win.setAlwaysOnTop(true, "screen-saver");
        win.setIgnoreMouseEvents(true); // Enables click to bypass the overlay
        win.loadURL(`data:text/html,<body style="margin:0;background:rgba(0,0,0,${opacity});"></body>`);

        overlays.push(win);
    });

    currentOpacity = opacity;
    isOn = true;
    updateTrayMenu();
}

function removeOverlays() {
    overlays.forEach(win => {
        if (!win.isDestroyed()) win.close();
    });
    overlays = [];
    isOn = false;
    updateTrayMenu();
}

function getArguments(rawArgs) {
    let args = rawArgs.filter(arg => !arg.startsWith('--')); // Removes electron args
    if (args.includes(ARG_ACTION.values.ON)) {
        args = args.slice(args.indexOf(ARG_ACTION.values.ON)); // [action, opacity]
    } else if (args.includes(ARG_ACTION.values.OFF)) {
        args = args.slice(args.indexOf(ARG_ACTION.values.OFF)); // [action]
    }
    return args;
}

function handleArgs(rawArgs) {
    const args = getArguments(rawArgs);

    const action = args[ARG_ACTION.index];
    const level = args[ARG_OPACITY.index] ? parseInt(args[ARG_OPACITY.index]) / 100 : currentOpacity;

    if (action === ARG_ACTION.values.ON) {
        createOverlays(level);
    } else if (action === ARG_ACTION.values.OFF) {
        removeOverlays();
    }
}

function createTray() {
    tray = new Tray(path.join(__dirname, "icon.png"));
    updateTrayMenu();
}

function updateTrayMenu() {
    const displays = screen.getAllDisplays();

    const statusLabel = isOn
        ? `✅ On @ ${Math.round(currentOpacity * 100)}%`
        : "❌ Off";

    const contextMenu = Menu.buildFromTemplate([
        { label: `Status: ${statusLabel}`, enabled: false },
        { type: "separator" },
        {
            label: "Monitor to keep highlighted",
            submenu: displays.map((d) => ({
                label: `Display ${d.label} - (${d.bounds.width}x${d.bounds.height})`,
                type: "radio",
                checked: d.label === selectedDisplayLabel,
                click: () => {
                    selectedDisplayLabel = d.label;
                    saveConfig();
                    if (isOn) {
                        createOverlays(currentOpacity);
                    }
                }
            }))
        },
        { type: "separator" },
        {
            label: "Turn On",
            click: () => createOverlays(currentOpacity),
        },
        {
            label: "Turn Off",
            click: () => removeOverlays(),
        },
        {
            label: "Set Opacity",
            submenu: [
                {
                    label: "30%", type: "radio", checked: currentOpacity === 0.3, click: () => {
                        saveConfig();
                        if (isOn) {
                            createOverlays(0.3);
                        }
                    }
                },
                {
                    label: "50%", type: "radio", checked: currentOpacity === 0.5, click: () => {
                        saveConfig();
                        if (isOn) {
                            createOverlays(0.5);
                        }
                    }
                },
                {
                    label: "70%", type: "radio", checked: currentOpacity === 0.7, click: () => {
                        saveConfig();
                        if (isOn) {
                            createOverlays(0.7);
                        }
                    }
                },
                {
                    label: "80%", type: "radio", checked: currentOpacity === 0.8, click: () => {
                        saveConfig();
                        if (isOn) {
                            createOverlays(0.8);
                        }
                    }
                },
                {
                    label: "100%", type: "radio", checked: currentOpacity === 1.0, click: () => {
                        saveConfig();
                        if (isOn) {
                            createOverlays(1.0);
                        }
                    }
                },
            ],
        },
        { type: "separator" },
        {
            label: "Quit",
            click: () => {
                removeOverlays();
                app.quit();
            },
        },
    ]);

    tray.setToolTip("Blackout");
    tray.setContextMenu(contextMenu);
}

function checkSelectedMonitor() {
    let isMonitorValid = false;
    if (selectedDisplayLabel) {
        isMonitorValid = screen.getAllDisplays().find(d => d.label === selectedDisplayLabel);
    }

    if (!isMonitorValid) {
        // Fallback: if nothing saved or invalid monitor found, use primary display
        selectedDisplayLabel = screen.getPrimaryDisplay().label;
        saveConfig();
    }
}

// Prevent quitting when all windows are closed in order to keep Tray alive
app.on("window-all-closed", (event) => {
    event.preventDefault();
    // Do nothing. Used just to keep tray alive preventing default behavior
});

// ---------------------- SINGLE INSTANCE ----------------------
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on("second-instance", (event, argv) => {
        // Used to be able to send arguments to the already running instance
        handleArgs(argv);
    });

    app.whenReady().then(() => {
        loadConfig();
        checkSelectedMonitor();
        createTray();
        handleArgs(process.argv);
    });
}
